# Christmas Wonderland

Premier site événementiel fonctionnel de fin d’année : sapin de Noël 3D procedural, interactions souris/tactiles, galerie immersive, médias, cadeaux, vœux et administration.

## Installation locale

Prérequis : Node.js 22 et npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir l’adresse locale affichée par Vite. La route d’administration est `/admin`.

## Commandes

- `npm run dev` — serveur de développement local
- `npm run typecheck` — vérification TypeScript
- `npm run build` — vérification TypeScript et build de production
- `npm run preview` — prévisualisation locale du build

## Mode démonstration

Sans variables Supabase, le site utilise un mode démonstration clairement identifié. Les photos, la piste audio, les cadeaux et les messages d’exemple sont marqués « Démo ». Les imports de l’administration sont enregistrés dans le stockage local du navigateur.

Ce mode ne fournit pas d’authentification sécurisée et ne doit pas être présenté comme un back-office de production.

## Configuration Supabase

1. Créer un projet Supabase.
2. Exécuter `supabase/schema.sql` dans l’éditeur SQL du projet. Il crée les tables, les politiques RLS et les buckets.
3. Créer un utilisateur dans Authentication, récupérer son UUID, puis lui donner le rôle administrateur :

```sql
insert into public.profiles (id, email, role)
values ('UUID_DE_L_UTILISATEUR', 'admin@example.com', 'admin');
```

4. Renseigner `.env.local` :

```bash
VITE_SUPABASE_URL=https://VOTRE-PROJET.supabase.co
VITE_SUPABASE_ANON_KEY=VOTRE_CLE_ANONYME
```

La clé anonyme peut être utilisée dans le frontend avec RLS. Ne jamais mettre de service_role key dans le code client.

Les tables gèrent les photos, vidéos, pistes audio, cadeaux, réglages et messages. Les visiteurs ne peuvent lire que les contenus publiés ; les administrateurs authentifiés peuvent les modifier.

**Point de sécurité à finaliser avant production :** les buckets de diffusion sont publics pour permettre la lecture des médias publiés. Les brouillons de fichiers ne doivent pas y être déposés ; utiliser le bucket privé `christmas-assets` et définir le workflow de déplacement vers un bucket public lors de la publication.

## Mises à jour en temps réel

Avec Supabase configuré, les tables de contenu et les réglages sont abonnés via Realtime. Chaque publication ou modification administrateur recharge les contenus publics sans rechargement des visiteurs. Un rafraîchissement toutes les 10 secondes sert de secours si Realtime est indisponible. Réexécutez `supabase/schema.sql` pour ajouter les tables à la publication `supabase_realtime`.

En mode démonstration local, seule la synchronisation entre les onglets du même navigateur est possible via l’événement `storage` ; le partage temps réel entre tous les visiteurs nécessite Supabase.

## Interactions

La souris et le tactile permettent de tourner le sapin, de zoomer, de naviguer dans la galerie et d’ouvrir les cadeaux. Aucun accès caméra n’est demandé et aucune image webcam n’est collectée. Le repli 2D reste disponible si WebGL est indisponible.

## Déploiement Vercel

Importer le dépôt dans Vercel avec les réglages Vite par défaut. Ajouter les variables d’environnement Supabase dans le projet Vercel.

Pour que `/admin` fonctionne aussi après rechargement ou lors d’un lien direct, ajouter une réécriture SPA vers `index.html` dans les réglages de routage du hébergement.

## Structure

- `src/components/three` — scène Three.js, sapin, neige et particules
- `src/components/ui` — galerie, médias, cadeaux, vœux et contrôles
- `src/components/admin` — gestion des contenus et réglages
- `src/hooks` — synchronisation Supabase et reconnaissance des gestes
- `src/store` — état Zustand et persistance du mode démo
- `supabase/schema.sql` — base de données, RLS et storage

## Décorations interactives

Le sapin comprend un ange irisé, une pomme dorée, des mini-sapins en verre et un globe avec renne. L’onglet administration **Sapin et thèmes** permet d’activer, désactiver ou redimensionner chaque décoration. Toucher une boule ou une décoration ouvre une boule photo contenant une image aléatoire de la galerie publiée. Les guirlandes pulsent avec le temps réel de la piste audio et reviennent à une animation douce en pause.

## Contributions visiteurs et modération

Les visiteurs peuvent envoyer un cadeau et un vœu depuis le site public. Le titre est obligatoire et chaque identifiant visiteur ne peut envoyer qu’une contribution de chaque type. Les contenus restent en attente jusqu’à leur publication par l’administrateur. Les vœux approuvés sont affichés en plusieurs cartes.

Les champs d’URL des cadeaux et du message permettent aussi d’importer un fichier local. Les images des cadeaux, vœux et photos visiteurs sont limitées à **2 Mo** en JPG, JPEG, PNG ou WebP. Les photos visiteurs passent également par la modération avant d’apparaître dans la galerie. Le diaporama démarre immédiatement, avance automatiquement et se met en pause à la fermeture.

Réexécutez `supabase/schema.sql` après une mise à jour pour ajouter `visitor_id`, les index d’unicité et les policies d’insertion des visiteurs.

## Vérifications effectuées

```bash
npm run typecheck
npm run build
```
