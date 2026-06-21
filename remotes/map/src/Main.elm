port module Main exposing (main)

import Browser
import Browser.Events
import Camera exposing (Box)
import City exposing (City, Point)
import Dict
import Ground
import Html exposing (Html)
import Html.Attributes exposing (attribute)
import Json.Decode as Decode exposing (Decoder)
import Random
import Ride exposing (Ride)
import Svg exposing (Svg, circle, g, path, polyline, rect, svg)
import Svg.Attributes exposing (class, cx, cy, d, fill, height, points, r, rx, transform, viewBox, width, x, y)
import Svg.Events exposing (onClick)
import Svg.Lazy exposing (lazy)
import Time
import Traffic exposing (Vehicle)


port rideChanged : (Decode.Value -> msg) -> Sub msg


port stop : (() -> msg) -> Sub msg


port tapped : Int -> Cmd msg


type alias Model =
    { city : City
    , ride : Ride
    , now : Float
    , camera : Box
    , vehicles : List Vehicle
    , seed : Random.Seed
    , calm : Bool
    , stopped : Bool
    }


type Msg
    = Tapped Int
    | RideChanged Decode.Value
    | Ticked Time.Posix
    | Stopped


main : Program Decode.Value (Maybe Model) Msg
main =
    Browser.element
        { init = \flags -> ( Decode.decodeValue decoder flags |> Result.toMaybe, Cmd.none )
        , update = \msg -> Maybe.map (update msg >> Tuple.mapFirst Just) >> Maybe.withDefault ( Nothing, Cmd.none )
        , view = Maybe.map view >> Maybe.withDefault (Html.text "")
        , subscriptions = Maybe.map subscriptions >> Maybe.withDefault Sub.none
        }


decoder : Decoder Model
decoder =
    Decode.map5 start
        (Decode.field "city" City.decoder)
        (Decode.field "ride" Ride.decoder)
        (Decode.field "now" Decode.float)
        (Decode.field "calm" Decode.bool)
        (Decode.field "seed" Decode.int)


start : City -> Ride -> Float -> Bool -> Int -> Model
start city ride now calm seed =
    let
        ( vehicles, next ) =
            Random.step (Traffic.generator city 34) (Random.initialSeed seed)
    in
    { city = city
    , ride = ride
    , now = now
    , camera = Camera.around city (focus city ride now)
    , vehicles = vehicles
    , seed = next
    , calm = calm
    , stopped = False
    }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Tapped junction ->
            ( model
            , if model.ride.editable then
                tapped junction

              else
                Cmd.none
            )

        RideChanged value ->
            ( { model | ride = Decode.decodeValue Ride.decoder value |> Result.withDefault model.ride }, Cmd.none )

        Ticked time ->
            ( tick (toFloat (Time.posixToMillis time)) model, Cmd.none )

        Stopped ->
            ( { model | stopped = True }, Cmd.none )


tick : Float -> Model -> Model
tick now model =
    let
        -- A hidden tab pauses frames. Do not catch up on return.
        seconds =
            clamp 0 0.1 ((now - model.now) / 1000)

        ( vehicles, seed ) =
            if model.calm then
                ( model.vehicles, model.seed )

            else
                Random.step (Traffic.advance model.city seconds model.vehicles) model.seed

        amount =
            if model.calm then
                1

            else
                1 - e ^ (-3 * seconds)
    in
    { model
        | now = now
        , vehicles = vehicles
        , seed = seed
        , camera = Camera.towards (Camera.around model.city (focus model.city model.ride now)) amount model.camera
    }


{-| What the camera keeps in view: the way ahead of the car, or the whole route.
-}
focus : City -> Ride -> Float -> List Point
focus city ride now =
    case Maybe.andThen (locate city now) ride.car of
        Just { rest } ->
            rest

        Nothing ->
            City.points city ride.route


locate : City -> Float -> Ride.Car -> Maybe { at : Point, heading : Float, rest : List Point }
locate city now car =
    let
        progress =
            if car.end <= car.start then
                1

            else
                (now - car.start) / (car.end - car.start)
    in
    City.follow progress (City.points city car.path)


subscriptions : Model -> Sub Msg
subscriptions model =
    if model.stopped then
        Sub.none

    else
        Sub.batch
            [ rideChanged RideChanged
            , stop (\_ -> Stopped)
            , Browser.Events.onAnimationFrame Ticked
            ]


view : Model -> Html Msg
view { city, ride, now, camera, vehicles } =
    let
        located =
            Maybe.andThen (locate city now) ride.car
    in
    svg [ class "map", viewBox (Camera.toViewBox camera), attribute "role" "img", attribute "aria-label" "City map" ]
        [ lazy Ground.view city
        , g [ class "map-traffic" ] (List.filterMap (vehicle city) vehicles)
        , route (Maybe.map .rest located |> Maybe.withDefault (City.points city ride.route))
        , lazy Ground.places city
        , lazy targets city
        , pin city "map-pickup" (Just ride.pickup)
        , pin city "map-dropoff" ride.dropoff
        , if ride.searching then
            pulse city ride.pickup

          else
            g [] []
        , Maybe.map2 rental located ride.car |> Maybe.withDefault (g [] [])
        ]


route : List Point -> Svg msg
route line =
    let
        coordinates =
            String.join " " (List.map (\at -> String.fromFloat at.x ++ "," ++ String.fromFloat at.y) line)
    in
    g [ class "map-route" ] [ polyline [ points coordinates ] [], polyline [ points coordinates ] [] ]


{-| Invisible discs that turn a tap anywhere into the nearest junction. The same
choices are in the panel, as a list that works from the keyboard.
-}
targets : City -> Svg Msg
targets city =
    Dict.toList city.junctions
        |> List.map (\( id, at ) -> disc "46" at [ onClick (Tapped id) ])
        |> g [ class "map-targets" ]


disc : String -> Point -> List (Svg.Attribute msg) -> Svg msg
disc radius at attributes =
    circle (cx (String.fromFloat at.x) :: cy (String.fromFloat at.y) :: r radius :: attributes) []


pin : City -> String -> Maybe Int -> Svg msg
pin city name junction =
    Maybe.andThen (City.pointAt city) junction
        |> Maybe.map
            (\at ->
                g [ class name, transform (translate at) ]
                    [ path [ d "M0 0C-5-9-15-15-15-27a15 15 0 1 1 30 0C15-15 5-9 0 0Z" ] []
                    , circle [ cy "-27", r "5.5" ] []
                    ]
            )
        |> Maybe.withDefault (g [] [])


pulse : City -> Int -> Svg msg
pulse city junction =
    City.pointAt city junction
        |> Maybe.map (\at -> g [ class "map-pulse", transform (translate at) ] [ circle [ r "60" ] [], circle [ r "60" ] [] ])
        |> Maybe.withDefault (g [] [])


translate : Point -> String
translate at =
    "translate(" ++ String.fromFloat at.x ++ " " ++ String.fromFloat at.y ++ ")"


vehicle : City -> Vehicle -> Maybe (Svg msg)
vehicle city { street, from, progress } =
    City.follow progress (City.points city [ from, City.other street from ])
        |> Maybe.map (\{ at, heading } -> body 11 5.5 "#8d88a8" at heading)


rental : { at : Point, heading : Float, rest : List Point } -> Ride.Car -> Svg msg
rental { at, heading } car =
    g [ class "map-rental" ] [ body 27 14 car.paint at heading ]


{-| A car from above: body and windscreen.
-}
body : Float -> Float -> String -> Point -> Float -> Svg msg
body long wide paint at heading =
    let
        value =
            String.fromFloat
    in
    g [ transform (translate at ++ " rotate(" ++ value heading ++ ")") ]
        [ rect [ x (value (-long / 2)), y (value (-wide / 2)), width (value long), height (value wide), rx (value (wide * 0.32)), fill paint ] []
        , rect [ x (value (long * 0.08)), y (value (-wide * 0.36)), width (value (long * 0.16)), height (value (wide * 0.72)), rx "1.5", fill "#1d1147" ] []
        ]
