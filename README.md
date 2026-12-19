# Christmas Wonderland

Expérience immersive de fin d’année avec un sapin de Noël 3D interactif.

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Les variables Supabase sont facultatives pour le mode démonstration local. Elles sont nécessaires pour la version administrateur connectée à Supabase.

## Commandes

- `npm run dev` — serveur de développement local
- `npm run build` — vérification TypeScript et build de production
- `npm run preview` — prévisualisation du build local

## Sécurité

Ne jamais commiter de clé secrète. Seule la clé anonyme Supabase est exposée dans le frontend, avec des politiques Row Level Security.
