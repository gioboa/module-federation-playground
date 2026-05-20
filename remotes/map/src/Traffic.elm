module Traffic exposing (Vehicle, advance, generator)

{-| Anonymous cars that wander over the network.
-}

import Network exposing (Leg, Network)
import Random exposing (Generator)


type alias Vehicle =
    { leg : Leg, from : String, progress : Float, speed : Float }


generator : Network -> Int -> Generator (List Vehicle)
generator network count =
    case network.legs of
        [] ->
            Random.constant []

        first :: rest ->
            Random.list count
                (Random.map4
                    (\leg forward progress speed ->
                        { leg = leg
                        , from =
                            if forward then
                                leg.a

                            else
                                leg.b
                        , progress = progress
                        , speed = speed
                        }
                    )
                    (Random.uniform first rest)
                    (Random.uniform True [ False ])
                    (Random.float 0 1)
                    (Random.float 9 18)
                )


{-| Moves every car. At a junction each one takes a random exit.
-}
advance : Network -> Float -> List Vehicle -> Generator (List Vehicle)
advance network seconds vehicles =
    List.foldr (\vehicle -> Random.map2 (::) (move network seconds vehicle)) (Random.constant []) vehicles


move : Network -> Float -> Vehicle -> Generator Vehicle
move network seconds vehicle =
    let
        progress =
            vehicle.progress + vehicle.speed * seconds / vehicle.leg.km

        at =
            Network.other vehicle.leg vehicle.from
    in
    if progress < 1 then
        Random.constant { vehicle | progress = progress }

    else
        case List.filter ((/=) vehicle.leg) (Network.exits network at) of
            [] ->
                Random.constant { vehicle | from = at, progress = 0 }

            first :: rest ->
                Random.uniform first rest
                    |> Random.map (\leg -> { vehicle | leg = leg, from = at, progress = 0 })
