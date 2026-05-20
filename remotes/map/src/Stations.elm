module Stations exposing (view)

import Dict
import Html exposing (Html, button, i, span, text)
import Html.Attributes exposing (class, classList, style, type_)
import Html.Events exposing (onClick)
import Network exposing (Network, Station, Trip)


{-| Real buttons over the drawing, so they keep their size and take focus.
-}
view : (String -> msg) -> { width : Float, height : Float } -> Network -> Trip -> List (Html msg)
view choose size network trip =
    List.map (station choose size trip) (Dict.values network.stations)


station : (String -> msg) -> { width : Float, height : Float } -> Trip -> Station -> Html msg
station choose size trip { id, name, x, y } =
    let
        role =
            if id == trip.from && id == trip.to then
                "Both ends"

            else if id == trip.from then
                "Pickup"

            else if id == trip.to then
                "Return"

            else
                ""
    in
    button
        [ type_ "button"
        , classList [ ( "map-station", True ), ( "map-end", role /= "" ) ]
        , style "left" (percent (x / size.width))
        , style "top" (percent (y / size.height))
        , onClick (choose id)
        ]
        [ i [] [ text (String.left 1 role) ]
        , span [] [ text name ]
        , span [ class "map-role" ] [ text role ]
        ]


percent : Float -> String
percent fraction =
    String.fromFloat (fraction * 100) ++ "%"
