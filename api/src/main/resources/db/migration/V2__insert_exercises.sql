-- V2 : catalogue d'exercices de départ (callisthénie et musculation).

insert into exercises (name, muscle_group, type) values
    -- Poussée
    ('Pompes',                      'Pectoraux',  'REPS'),
    ('Pompes déclinées',            'Pectoraux',  'REPS'),
    ('Pompes diamant',              'Bras',       'REPS'),
    ('Pompes pike',                 'Épaules',    'REPS'),
    ('Pompes en équilibre',         'Épaules',    'REPS'),
    ('Dips',                        'Pectoraux',  'REPS'),
    ('Développé couché',            'Pectoraux',  'REPS'),
    ('Développé militaire',         'Épaules',    'REPS'),
    -- Tirage
    ('Tractions',                   'Dos',        'REPS'),
    ('Tractions supination',        'Dos',        'REPS'),
    ('Rowing australien',           'Dos',        'REPS'),
    ('Muscle-up',                   'Dos',        'REPS'),
    ('Rowing barre',                'Dos',        'REPS'),
    ('Soulevé de terre',            'Dos',        'REPS'),
    ('Curl biceps',                 'Bras',       'REPS'),
    -- Jambes
    ('Squats',                      'Jambes',     'REPS'),
    ('Fentes',                      'Jambes',     'REPS'),
    ('Squat bulgare',               'Jambes',     'REPS'),
    ('Pistol squat',                'Jambes',     'REPS'),
    ('Squat barre',                 'Jambes',     'REPS'),
    -- Abdominaux et gainage
    ('Relevés de jambes suspendu',  'Abdominaux', 'REPS'),
    ('Gainage',                     'Abdominaux', 'DURATION'),
    ('Gainage latéral',             'Abdominaux', 'DURATION'),
    ('Hollow body',                 'Abdominaux', 'DURATION'),
    ('L-sit',                       'Abdominaux', 'DURATION'),
    -- Isométrie
    ('Équilibre sur les mains',     'Épaules',    'DURATION'),
    ('Suspension à la barre',       'Dos',        'DURATION');
