-- V3 : RepTrack se consacre à la callisthénie (exercices au poids du corps, éventuellement lestés).
-- V2 est déjà appliquée et ne doit pas être modifiée : c'est cette nouvelle migration qui fait évoluer le catalogue.

-- 1. Les exercices sont rangés par famille de mouvements, comme dans un programme de callisthénie
--    (poussée, tirage, jambes, gainage, figures), et non plus par muscle.
alter table exercises rename column muscle_group to category;

-- 2. Retrait des exercices de musculation (barre, haltères).
--    Leurs séries sont supprimées d'abord (sinon la clé étrangère de workout_sets bloque),
--    puis les séances devenues vides, car une séance a toujours au moins une série.
--    (L'appli n'a pas encore d'utilisateurs réels ; en production, on préviendrait avant de supprimer des données.)
delete from workout_sets
where exercise_id in (
    select id from exercises
    where name in ('Développé couché', 'Développé militaire', 'Rowing barre', 'Soulevé de terre', 'Curl biceps', 'Squat barre')
);

delete from workouts
where not exists (select 1 from workout_sets where workout_sets.workout_id = workouts.id);

delete from exercises
where name in ('Développé couché', 'Développé militaire', 'Rowing barre', 'Soulevé de terre', 'Curl biceps', 'Squat barre');

-- 3. Les exercices restants prennent leur nouvelle catégorie.
update exercises set category = 'Poussée'
where name in ('Pompes', 'Pompes déclinées', 'Pompes diamant', 'Pompes pike', 'Pompes en équilibre', 'Dips');

update exercises set category = 'Tirage'
where name in ('Tractions', 'Tractions supination', 'Rowing australien', 'Suspension à la barre');

update exercises set category = 'Jambes'
where name in ('Squats', 'Fentes', 'Squat bulgare', 'Pistol squat');

update exercises set category = 'Gainage'
where name in ('Relevés de jambes suspendu', 'Gainage', 'Gainage latéral', 'Hollow body');

-- Les figures (skills) : mouvements techniques qu'on travaille par étapes de progression.
update exercises set category = 'Figures'
where name in ('Muscle-up', 'L-sit', 'Équilibre sur les mains');

-- 4. Nouveaux exercices, en particulier les figures et leurs étapes.
--    Une étape plus facile est un exercice à part ("Front lever groupé", puis "Front lever") :
--    on suit ainsi sa progression étape par étape, sans changer le modèle de données.
insert into exercises (name, category, type) values
    -- Poussée
    ('Pompes archer',              'Poussée', 'REPS'),
    ('Pompes pseudo-planche',      'Poussée', 'REPS'),
    ('Dips sur barre droite',      'Poussée', 'REPS'),
    -- Tirage
    ('Tractions archer',           'Tirage',  'REPS'),
    ('Tractions explosives',       'Tirage',  'REPS'),
    -- Jambes
    ('Squats sautés',              'Jambes',  'REPS'),
    ('Nordic curl',                'Jambes',  'REPS'),
    -- Gainage
    ('Toes to bar',                'Gainage', 'REPS'),
    ('Dragon flag',                'Gainage', 'REPS'),
    -- Figures (tenues en secondes)
    ('Front lever groupé',         'Figures', 'DURATION'),
    ('Front lever',                'Figures', 'DURATION'),
    ('Back lever groupé',          'Figures', 'DURATION'),
    ('Back lever',                 'Figures', 'DURATION'),
    ('Planche groupée',            'Figures', 'DURATION'),
    ('Planche',                    'Figures', 'DURATION'),
    ('Drapeau',                    'Figures', 'DURATION'),
    ('V-sit',                      'Figures', 'DURATION');
