module City exposing (City, Junction, Place, Point, Street, decoder, exits, follow, other, pointAt, points)

{-| The city, as sent by the shared ride package.
-}

import Dict exposing (Dict)
import Json.Decode as Decode exposing (Decoder)


type alias Point =
    { x : Float, y : Float }


type alias Junction =
    { id : Int, x : Float, y : Float }


type alias Street =
    { a : Int, b : Int, km : Float, avenue : Bool }


type alias Place =
    { name : String, junction : Int }


type alias City =
    { width : Float
    , height : Float
    , junctions : Dict Int Point
    , streets : List Street
    , places : List Place
    , blocks : List (List Point)
    , park : List Point
    , river : List Point
    , outskirts : List (List Point)
    }


decoder : Decoder City
decoder =
    let
        polygon =
            Decode.list (Decode.map2 Point (Decode.index 0 Decode.float) (Decode.index 1 Decode.float))
    in
    Decode.map8 City
        (Decode.field "width" Decode.float)
        (Decode.field "height" Decode.float)
        (Decode.field "junctions" (Decode.map (List.map (\{ id, x, y } -> ( id, Point x y )) >> Dict.fromList) (Decode.list junctionDecoder)))
        (Decode.field "streets" (Decode.list streetDecoder))
        (Decode.field "places" (Decode.list placeDecoder))
        (Decode.field "blocks" (Decode.list polygon))
        (Decode.field "park" polygon)
        (Decode.field "river" polygon)
        |> Decode.andThen (\city -> Decode.map city (Decode.field "outskirts" (Decode.list polygon)))


junctionDecoder : Decoder Junction
junctionDecoder =
    Decode.map3 Junction (Decode.field "id" Decode.int) (Decode.field "x" Decode.float) (Decode.field "y" Decode.float)


streetDecoder : Decoder Street
streetDecoder =
    Decode.map4 Street
        (Decode.field "a" Decode.int)
        (Decode.field "b" Decode.int)
        (Decode.field "km" Decode.float)
        (Decode.field "avenue" Decode.bool)


placeDecoder : Decoder Place
placeDecoder =
    Decode.map2 Place (Decode.field "name" Decode.string) (Decode.field "junction" Decode.int)


pointAt : City -> Int -> Maybe Point
pointAt city id =
    Dict.get id city.junctions


points : City -> List Int -> List Point
points city =
    List.filterMap (pointAt city)


other : Street -> Int -> Int
other street junction =
    if street.a == junction then
        street.b

    else
        street.a


exits : City -> Int -> List Street
exits city junction =
    List.filter (\street -> street.a == junction || street.b == junction) city.streets


{-| Walks part of the way along a line, 0 to 1. Gives the position, the heading
in degrees and the rest of the line.
-}
follow : Float -> List Point -> Maybe { at : Point, heading : Float, rest : List Point }
follow progress line =
    walk (clamp 0 1 progress * total line) 0 line


total : List Point -> Float
total line =
    List.sum (List.map2 distance line (List.drop 1 line))


distance : Point -> Point -> Float
distance a b =
    sqrt ((b.x - a.x) ^ 2 + (b.y - a.y) ^ 2)


walk : Float -> Float -> List Point -> Maybe { at : Point, heading : Float, rest : List Point }
walk left heading line =
    case line of
        [] ->
            Nothing

        [ last ] ->
            Just { at = last, heading = heading, rest = [ last ] }

        a :: b :: rest ->
            let
                length =
                    distance a b

                direction =
                    atan2 (b.y - a.y) (b.x - a.x) * 180 / pi
            in
            if left < length then
                let
                    at =
                        Point (a.x + (b.x - a.x) * left / length) (a.y + (b.y - a.y) * left / length)
                in
                Just { at = at, heading = direction, rest = at :: b :: rest }

            else
                walk (left - length) direction (b :: rest)
