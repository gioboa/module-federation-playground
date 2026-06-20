module Traffic exposing (Vehicle, advance, generator)

{-| Other cars that wander around the city.
-}

import City exposing (City, Street)
import Random exposing (Generator)


type alias Vehicle =
    { street : Street, from : Int, progress : Float, speed : Float }


generator : City -> Int -> Generator (List Vehicle)
generator city count =
    case city.streets of
        [] ->
            Random.constant []

        first :: rest ->
            Random.list count
                (Random.map3 (\street progress speed -> { street = street, from = street.a, progress = progress, speed = speed })
                    (Random.uniform first rest)
                    (Random.float 0 1)
                    (Random.float 0.08 0.18)
                )


{-| Moves every car. At a junction each one takes a random exit.
-}
advance : City -> Float -> List Vehicle -> Generator (List Vehicle)
advance city seconds =
    List.foldr (\vehicle -> Random.map2 (::) (move city seconds vehicle)) (Random.constant [])


move : City -> Float -> Vehicle -> Generator Vehicle
move city seconds vehicle =
    let
        progress =
            vehicle.progress + vehicle.speed * seconds / vehicle.street.km

        at =
            City.other vehicle.street vehicle.from
    in
    if progress < 1 then
        Random.constant { vehicle | progress = progress }

    else
        case List.filter ((/=) vehicle.street) (City.exits city at) of
            [] ->
                Random.constant { vehicle | from = at, progress = 0 }

            first :: rest ->
                Random.uniform first rest
                    |> Random.map (\street -> { vehicle | street = street, from = at, progress = 0 })
