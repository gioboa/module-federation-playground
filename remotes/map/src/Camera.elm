module Camera exposing (Box, around, toViewBox, towards)

{-| The visible part of the map.
-}

import City exposing (City, Point)


type alias Box =
    { x : Float, y : Float, width : Float, height : Float }


{-| Frames some points, but never closer than a few blocks. Without points it
shows the whole city.
-}
around : City -> List Point -> Box
around city points =
    case points of
        [] ->
            { x = 0, y = 0, width = city.width, height = city.height }

        first :: rest ->
            let
                fold pick field =
                    List.foldl (field >> pick) (field first) rest

                ( left, right ) =
                    ( fold min .x, fold max .x )

                ( top, bottom ) =
                    ( fold min .y, fold max .y )

                width =
                    max 420 (right - left + 180)

                height =
                    max 320 (bottom - top + 180)
            in
            { x = (left + right - width) / 2, y = (top + bottom - height) / 2, width = width, height = height }


{-| Part of the way from one box to another.
-}
towards : Box -> Float -> Box -> Box
towards target amount box =
    let
        ease field =
            field box + (field target - field box) * amount
    in
    { x = ease .x, y = ease .y, width = ease .width, height = ease .height }


toViewBox : Box -> String
toViewBox { x, y, width, height } =
    String.join " " (List.map String.fromFloat [ x, y, width, height ])
