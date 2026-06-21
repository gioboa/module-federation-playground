module Ride exposing (Car, Ride, decoder)

import Json.Decode as Decode exposing (Decoder)


{-| A car on its way. Times are milliseconds since 1970.
-}
type alias Car =
    { path : List Int, start : Float, end : Float, paint : String }


type alias Ride =
    { pickup : Int
    , dropoff : Maybe Int
    , route : List Int
    , car : Maybe Car
    , searching : Bool
    , editable : Bool
    }


decoder : Decoder Ride
decoder =
    Decode.map6 Ride
        (Decode.field "pickup" Decode.int)
        (Decode.field "dropoff" (Decode.nullable Decode.int))
        (Decode.field "route" (Decode.list Decode.int))
        (Decode.field "car" (Decode.nullable carDecoder))
        (Decode.field "searching" Decode.bool)
        (Decode.field "editable" Decode.bool)


carDecoder : Decoder Car
carDecoder =
    Decode.map4 Car
        (Decode.field "path" (Decode.list Decode.int))
        (Decode.field "start" Decode.float)
        (Decode.field "end" Decode.float)
        (Decode.field "paint" Decode.string)
