port module Main exposing (main)

import Browser
import Browser.Events
import Dict
import Directions
import Drive
import Html exposing (Html, button, div, h1, section, small, strong, text)
import Html.Attributes exposing (attribute, class, type_)
import Html.Events exposing (onClick)
import Html.Lazy exposing (lazy2)
import Json.Decode as Decode exposing (Decoder)
import Network exposing (Network, Trip)
import Random
import Roads
import Stations
import Svg exposing (Svg, circle, g, svg)
import Svg.Attributes as Svg
import Traffic exposing (Vehicle)


port tripChanged : (Decode.Value -> msg) -> Sub msg


port stop : (() -> msg) -> Sub msg


port choose : { end : String, station : String } -> Cmd msg


type End
    = Pickup
    | Return


type alias Model =
    { network : Network
    , trip : Trip
    , end : End
    , vehicles : List Vehicle
    , seed : Random.Seed
    , km : Float
    , moving : Bool
    }


type Msg
    = Chose String
    | Switched End
    | TripChanged Decode.Value
    | Ticked Float
    | Stopped


size : { width : Float, height : Float }
size =
    { width = 920, height = 660 }


main : Program Decode.Value (Maybe Model) Msg
main =
    Browser.element
        { init = \flags -> ( Decode.decodeValue flagsDecoder flags |> Result.toMaybe, Cmd.none )
        , update = \msg -> Maybe.map (update msg >> Tuple.mapFirst Just) >> Maybe.withDefault ( Nothing, Cmd.none )
        , view = Maybe.map view >> Maybe.withDefault (text "")
        , subscriptions = Maybe.map subscriptions >> Maybe.withDefault Sub.none
        }


flagsDecoder : Decoder Model
flagsDecoder =
    Decode.map5 start
        (Decode.field "stations" (Decode.list Network.stationDecoder))
        (Decode.field "legs" (Decode.list Network.legDecoder))
        (Decode.field "trip" Network.tripDecoder)
        (Decode.field "calm" Decode.bool)
        (Decode.field "seed" Decode.int)


start : List Network.Station -> List Network.Leg -> Trip -> Bool -> Int -> Model
start stations legs trip calm seed =
    let
        network =
            { stations = Dict.fromList (List.map (\station -> ( station.id, station )) stations), legs = legs }

        ( vehicles, next ) =
            Random.step (Traffic.generator network 26) (Random.initialSeed seed)
    in
    { network = network
    , trip = trip
    , end = Pickup
    , vehicles = vehicles
    , seed = next
    , km = 0
    , moving = not calm
    }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Chose station ->
            case model.end of
                Pickup ->
                    ( { model | end = Return }, choose { end = "from", station = station } )

                Return ->
                    ( { model | end = Pickup }, choose { end = "to", station = station } )

        Switched end ->
            ( { model | end = end }, Cmd.none )

        TripChanged value ->
            case Decode.decodeValue Network.tripDecoder value of
                Ok trip ->
                    ( { model
                        | trip = trip
                        , km =
                            if trip.stops == model.trip.stops then
                                model.km

                            else
                                0
                      }
                    , Cmd.none
                    )

                Err _ ->
                    ( model, Cmd.none )

        Ticked milliseconds ->
            ( tick (min 0.1 (milliseconds / 1000)) model, Cmd.none )

        Stopped ->
            ( { model | moving = False }, Cmd.none )


tick : Float -> Model -> Model
tick seconds model =
    let
        ( vehicles, seed ) =
            Random.step (Traffic.advance model.network seconds model.vehicles) model.seed

        km =
            model.km + seconds * 90
    in
    { model
        | vehicles = vehicles
        , seed = seed
        , km =
            if km < model.trip.km then
                km

            else
                0
    }


subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ tripChanged TripChanged
        , stop (\_ -> Stopped)
        , if model.moving then
            Browser.Events.onAnimationFrameDelta Ticked

          else
            Sub.none
        ]


view : Model -> Html Msg
view model =
    section [ class "map" ]
        [ div [ class "map-panel" ]
            (h1 [] [ text "Where to?" ]
                :: div [ class "map-ends", attribute "role" "radiogroup", attribute "aria-label" "Station to choose" ]
                    [ endButton model Pickup "Pickup" model.trip.from
                    , endButton model Return "Return" model.trip.to
                    ]
                :: Directions.view model.network model.trip
            )
        , div [ class "map-area" ]
            (svg [ Svg.viewBox "0 0 920 660", attribute "aria-hidden" "true" ]
                [ lazy2 roads model.network model.trip
                , g [] (List.filterMap (vehicle model.network) model.vehicles)
                , rental model
                ]
                :: Stations.view Chose size model.network model.trip
            )
        ]


endButton : Model -> End -> String -> String -> Html Msg
endButton model which label station =
    button
        [ type_ "button"
        , attribute "role" "radio"
        , attribute "aria-checked"
            (if model.end == which then
                "true"

             else
                "false"
            )
        , onClick (Switched which)
        ]
        [ small [] [ text label ]
        , strong [] [ text (Dict.get station model.network.stations |> Maybe.map .name |> Maybe.withDefault "") ]
        ]


{-| Only drawn again when the route changes, not on every frame.
-}
roads : Network -> Trip -> Svg msg
roads network trip =
    g [] (Roads.view network trip)


vehicle : Network -> Vehicle -> Maybe (Svg msg)
vehicle network { leg, from, progress } =
    Network.along network leg from progress |> Maybe.map (dot "map-vehicle" "3.5" [])


rental : Model -> Svg msg
rental model =
    if model.trip.km == 0 then
        g [] []

    else
        Drive.position model.network model.trip model.km
            |> Maybe.map (dot "map-rental" "10" [ Svg.fill model.trip.paint ])
            |> Maybe.withDefault (g [] [])


dot : String -> String -> List (Html.Attribute msg) -> Network.Point -> Svg msg
dot name radius attributes { x, y } =
    circle (Svg.class name :: Svg.r radius :: Svg.cx (String.fromFloat x) :: Svg.cy (String.fromFloat y) :: attributes) []
