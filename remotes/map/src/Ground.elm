module Ground exposing (places, view)

{-| Everything on the map that never moves.
-}

import City exposing (City, Point, Street)
import Svg exposing (Svg, circle, g, polygon, polyline, text, text_)
import Svg.Attributes exposing (class, cx, cy, points, r, x, y)


view : City -> Svg msg
view city =
    let
        ( avenues, streets ) =
            List.partition .avenue city.streets
    in
    g []
        [ g [ class "map-block" ] (List.map (shape polygon) city.blocks)
        , shape polygon city.park |> withClass "map-park"
        , shape polyline city.river |> withClass "map-river"
        , g [ class "map-street" ] (List.map (shape polyline) city.outskirts ++ List.map (road city) streets)
        , g [ class "map-avenue" ] (List.map (road city) avenues)
        ]


{-| Names go on top of the route, under their junction, to leave room for pins.
-}
places : City -> Svg msg
places city =
    g [ class "map-place" ] (List.filterMap (place city) city.places)


withClass : String -> Svg msg -> Svg msg
withClass name child =
    g [ class name ] [ child ]


shape : (List (Svg.Attribute msg) -> List (Svg msg) -> Svg msg) -> List Point -> Svg msg
shape element line =
    element [ points (String.join " " (List.map (\at -> String.fromFloat at.x ++ "," ++ String.fromFloat at.y) line)) ] []


road : City -> Street -> Svg msg
road city street =
    shape polyline (City.points city [ street.a, street.b ])


place : City -> City.Place -> Maybe (Svg msg)
place city { name, junction } =
    City.pointAt city junction
        |> Maybe.map
            (\at ->
                g []
                    [ circle [ cx (String.fromFloat at.x), cy (String.fromFloat at.y), r "6" ] []
                    , text_ [ x (String.fromFloat at.x), y (String.fromFloat (at.y + 25)) ] [ text name ]
                    ]
            )
