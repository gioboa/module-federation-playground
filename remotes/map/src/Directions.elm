module Directions exposing (view)

import Dict
import Html exposing (Html, b, li, ol, p, span, strong, text)
import Html.Attributes exposing (attribute)
import Network exposing (Leg, Network, Trip)


view : Network -> Trip -> List (Html msg)
view network trip =
    if trip.km == 0 then
        [ p [] [ text "You bring the car back where you picked it up, so there is no return fee." ] ]

    else
        [ ol [ attribute "aria-label" "Directions" ]
            (List.map2 (direction network) trip.legs (List.drop 1 trip.stops))
        , p []
            [ strong [] [ text (String.fromFloat trip.km ++ " km") ]
            , text " by the shortest route. Distances are approximate."
            ]
        ]


direction : Network -> Leg -> String -> Html msg
direction network leg stop =
    li []
        [ b [] [ text leg.road ]
        , span [] [ text (nameOf network stop) ]
        , span [] [ text (String.fromFloat leg.km ++ " km") ]
        ]


nameOf : Network -> String -> String
nameOf network id =
    Dict.get id network.stations |> Maybe.map .name |> Maybe.withDefault id
