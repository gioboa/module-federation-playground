module Roads exposing (view)

import Dict
import Network exposing (Leg, Network, Trip)
import Svg exposing (Svg, g, line, rect, text, text_)
import Svg.Attributes exposing (class, height, rx, transform, width, x, x1, x2, y, y1, y2)


view : Network -> Trip -> List (Svg msg)
view network trip =
    List.filterMap (road network trip) network.legs
        ++ List.filterMap (label network) (longestLegs network.legs)


road : Network -> Trip -> Leg -> Maybe (Svg msg)
road network trip leg =
    Maybe.map2
        (\a b ->
            line
                [ class
                    (if List.member leg trip.legs then
                        "map-road map-chosen"

                     else
                        "map-road"
                    )
                , x1 (String.fromFloat a.x)
                , y1 (String.fromFloat a.y)
                , x2 (String.fromFloat b.x)
                , y2 (String.fromFloat b.y)
                ]
                []
        )
        (Dict.get leg.a network.stations)
        (Dict.get leg.b network.stations)


{-| A road is labelled once, on its longest leg.
-}
longestLegs : List Leg -> List Leg
longestLegs legs =
    let
        keep leg =
            Dict.update leg.road
                (\best ->
                    case best of
                        Just found ->
                            if found.km >= leg.km then
                                best

                            else
                                Just leg

                        Nothing ->
                            Just leg
                )
    in
    Dict.values (List.foldl keep Dict.empty legs)


label : Network -> Leg -> Maybe (Svg msg)
label network leg =
    Network.along network leg leg.a 0.5
        |> Maybe.map
            (\at ->
                g [ class "map-label", transform ("translate(" ++ String.fromFloat at.x ++ " " ++ String.fromFloat at.y ++ ")") ]
                    [ rect [ x "-19", y "-12", width "38", height "24", rx "5" ] []
                    , text_ [ y "6" ] [ text leg.road ]
                    ]
            )
