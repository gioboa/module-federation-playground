module Drive exposing (position)

{-| Where the rental is after some kilometres of its route.
-}

import Network exposing (Leg, Network, Point, Trip)


position : Network -> Trip -> Float -> Maybe Point
position network trip km =
    step network (List.map2 Tuple.pair trip.legs trip.stops) km


step : Network -> List ( Leg, String ) -> Float -> Maybe Point
step network legs km =
    case legs of
        [] ->
            Nothing

        ( leg, from ) :: rest ->
            if km <= leg.km then
                Network.along network leg from (km / leg.km)

            else
                step network rest (km - leg.km)
