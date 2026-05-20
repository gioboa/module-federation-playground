module Network exposing (Leg, Network, Point, Station, Trip, along, exits, legDecoder, other, stationDecoder, tripDecoder)

{-| The motorway network, as sent by the shared trip package.
-}

import Dict exposing (Dict)
import Json.Decode as Decode exposing (Decoder)


type alias Point =
    { x : Float, y : Float }


type alias Station =
    { id : String, name : String, x : Float, y : Float }


type alias Leg =
    { road : String, a : String, b : String, km : Float }


type alias Network =
    { stations : Dict String Station, legs : List Leg }


type alias Trip =
    { from : String
    , to : String
    , paint : String
    , km : Float
    , legs : List Leg
    , stops : List String
    }


stationDecoder : Decoder Station
stationDecoder =
    Decode.map4 Station
        (Decode.field "id" Decode.string)
        (Decode.field "name" Decode.string)
        (Decode.field "x" Decode.float)
        (Decode.field "y" Decode.float)


legDecoder : Decoder Leg
legDecoder =
    Decode.map4 Leg
        (Decode.field "road" Decode.string)
        (Decode.field "a" Decode.string)
        (Decode.field "b" Decode.string)
        (Decode.field "km" Decode.float)


tripDecoder : Decoder Trip
tripDecoder =
    Decode.map6 Trip
        (Decode.field "from" Decode.string)
        (Decode.field "to" Decode.string)
        (Decode.field "paint" Decode.string)
        (Decode.field "km" Decode.float)
        (Decode.field "legs" (Decode.list legDecoder))
        (Decode.field "stops" (Decode.list Decode.string))


{-| The other end of a leg.
-}
other : Leg -> String -> String
other leg station =
    if leg.a == station then
        leg.b

    else
        leg.a


{-| Every leg out of a station.
-}
exits : Network -> String -> List Leg
exits network station =
    List.filter (\leg -> leg.a == station || leg.b == station) network.legs


{-| A point part of the way along a leg, 0 at `from` and 1 at the other end.
-}
along : Network -> Leg -> String -> Float -> Maybe Point
along network leg from progress =
    Maybe.map2
        (\a b -> Point (a.x + (b.x - a.x) * progress) (a.y + (b.y - a.y) * progress))
        (Dict.get from network.stations)
        (Dict.get (other leg from) network.stations)
