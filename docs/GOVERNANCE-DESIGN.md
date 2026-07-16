# Conception de gouvernance et document maître

Mutua Studio aide à **concevoir**, **tester** et **documenter** une gouvernance coopérative.

## Livrable principal

Un **document maître unique**, par exemple :

> Dossier de constitution et de gouvernance de [Nom de la coopérative]

Export principal : **ODT** et **HTML imprimable**.  
Le JSON structuré est un export **technique** (sauvegarde de projet), pas le livrable entrepreneur.

## Modularité interne, sortie unique

Les objets `designSummary`, `charter`, `resilienceReport`, etc. restent dans le modèle structuré.  
Ils sont **assemblés en sections et annexes** d’un seul document (`MutuaMasterDocument.assembleMasterDocument`).

## Trois phases

1. Concevoir l’organisation  
2. Tester la résilience (20 scénarios)  
3. Produire le **document maître** cohérent  

## Types de contenu

Dans le document : obligation légale locale · garde-fou Mutua · choix organisation · recommandation · question ouverte · validation professionnelle (encadrés sobres, lisibles en niveaux de gris).

## Fixtures

`fixtures/governance/` — synthétiques uniquement.
