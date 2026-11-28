'use strict';
/* ===== Driver names and racing families (2.6.12) =====
   Bigger name pools: about 20 first names x 20 surnames for the larger nations and 12 x 12 for the rest (was 3-12 each), so drivers of one
   nation no longer share four surnames. Real F1 drivers' surnames are left out. Existing drivers keep their names.
   New names come from a hash of the person counter, not from the race random numbers, so a name choice never shifts a race.
   A new driver avoids a surname already carried by an active driver of the same nation, unless the game makes him a brother on purpose:
   about 1 in 100 new drivers is the younger brother of a driver of the same nation (1 to 9 years older), never more than 3 families racing
   at once. Older careers: at most two same-surname, same-nation pairs 1-8 years apart become brothers once (S.famV), F1 team-mates first.
   Families are shown in the driver dossier only, and reported in the news and Story pack. */
var NAME_POOLS = {
  GB: [['Harry', 'Alfie', 'Archie', 'Jack', 'Oscar', 'George', 'Theo', 'Louis', 'Ethan', 'Max', 'Rory', 'Toby', 'Freddie', 'Henry', 'Callum', 'Jamie', 'Kieran', 'Ollie', 'Reece', 'Sam', 'Ben', 'Joe'],
       ['Turner', 'Hughes', 'Bennett', 'Fletcher', 'Marsden', 'Holloway', 'Pritchard', 'Ashworth', 'Whitlock', 'Calloway', 'Pemberton', 'Hartley', 'Barnes', 'Crossley', 'Dawson', 'Fenwick', 'Greaves', 'Hargreaves', 'Kendall', 'Lockwood', 'Mercer', 'Northcott', 'Rowley', 'Sutcliffe', 'Thornton', 'Wainwright']],
  FR: [['Lucas', 'Mathis', 'Arthur', 'Nolan', 'Enzo', 'Clément', 'Bastien', 'Raphaël', 'Théo', 'Hugo', 'Maxence', 'Antoine', 'Julien', 'Quentin', 'Romain', 'Victor', 'Adrien', 'Baptiste', 'Corentin', 'Damien'],
       ['Girard', 'Morel', 'Fontaine', 'Rousseau', 'Chevalier', 'Perrin', 'Lambert', 'Faure', 'Garnier', 'Bonnet', 'Mercier', 'Blanchard', 'Guérin', 'Lefèvre', 'Masson', 'Renaud', 'Vasseur', 'Barbier', 'Leclair', 'Delmas']],
  DE: [['Felix', 'Leon', 'Paul', 'Niklas', 'Moritz', 'Tim', 'Jannik', 'Luca', 'Finn', 'Jonas', 'Maximilian', 'Lennart', 'Tobias', 'Fabian', 'Julian', 'Simon', 'Marvin', 'Dominik', 'Kilian', 'Bastian'],
       ['Krüger', 'Hartmann', 'Becker', 'Schreiber', 'Lorenz', 'Brandt', 'Kessler', 'Wolff', 'Neumann', 'Vogel', 'Zimmermann', 'Fuchs', 'Engel', 'Richter', 'Lange', 'Winkler', 'Seidel', 'Kraus', 'Brenner', 'Albrecht']],
  IT: [['Marco', 'Andrea', 'Davide', 'Tommaso', 'Gabriele', 'Riccardo', 'Edoardo', 'Filippo', 'Lorenzo', 'Matteo', 'Alessio', 'Federico', 'Simone', 'Nicolò', 'Pietro', 'Luca', 'Giacomo', 'Stefano', 'Emanuele', 'Samuele'],
       ['Bianchi', 'Galli', 'Marchetti', 'Conti', 'Lombardi', 'Serra', 'Fabbri', 'Moretto', 'Ferri', 'Barbieri', 'Rinaldi', 'Ruggeri', 'Valentini', 'Cattaneo', 'Mancini', 'Pellegrini', 'Testa', 'Bellini', 'Gentile', 'Orlando']],
  ES: [['Pablo', 'Daniel', 'Álvaro', 'Marc', 'Sergio', 'Hugo', 'Javier', 'Adrián', 'Iván', 'Raúl', 'Óscar', 'Diego', 'Rubén', 'Jorge', 'Mario', 'Víctor', 'Héctor', 'Pau', 'Eric', 'Unai'],
       ['Navarro', 'Ruiz', 'Castillo', 'Morales', 'Vidal', 'Romero', 'Ortega', 'Delgado', 'Molina', 'Herrero', 'Iglesias', 'Garrido', 'Cortés', 'Prieto', 'Santana', 'Lozano', 'Cabrera', 'Pascual', 'Soler', 'Varela']],
  NL: [['Sem', 'Daan', 'Thijs', 'Lars', 'Jesse', 'Ruben', 'Bram', 'Luuk', 'Milan', 'Stijn', 'Niels', 'Joris', 'Koen', 'Tygo', 'Finn', 'Jelle', 'Wessel', 'Sven', 'Rik', 'Mats'],
       ['Bakker', 'Janssen', 'Visser', 'Smit', 'Meijer', 'van Dam', 'Mulder', 'de Boer', 'Bos', 'Vos', 'Dekker', 'van Leeuwen', 'Kok', 'Brouwer', 'de Groot', 'Hendriks', 'Peters', 'Schouten', 'van Dijk', 'Kuipers']],
  BR: [['Pedro', 'Gabriel', 'Enzo', 'Rafael', 'Felipe', 'Caio', 'Lucas', 'Matheus', 'Thiago', 'Vinícius', 'Gustavo', 'Bruno', 'Leonardo', 'Rodrigo', 'Igor', 'Arthur', 'Davi', 'Henrique', 'Otávio', 'Murilo'],
       ['Oliveira', 'Barbosa', 'Ferraz', 'Machado', 'Pereira', 'Teixeira', 'Carvalho', 'Moura', 'Ribeiro', 'Almeida', 'Cardoso', 'Nogueira', 'Pinheiro', 'Rezende', 'Siqueira', 'Toledo', 'Vieira', 'Azevedo', 'Fonseca', 'Lacerda']],
  AU: [['Jack', 'Liam', 'Cooper', 'Mitchell', 'Lachlan', 'Riley', 'Hudson', 'Archer', 'Flynn', 'Bailey', 'Jayden', 'Kai', 'Zac', 'Harrison', 'Angus', 'Brodie', 'Tate', 'Jett', 'Hayden', 'Lincoln'],
       ['Walsh', 'Kennedy', 'Hayes', 'McKay', 'Doyle', 'Reid', 'Gallagher', 'Thornbury', 'Bishop', 'Coates', 'Dunstan', 'Ellery', 'Fairweather', 'Hollis', 'Lambeth', 'Mackenzie', 'Prescott', 'Rourke', 'Sheridan', 'Tasker']],
  US: [['Logan', 'Tyler', 'Mason', 'Hunter', 'Carter', 'Brody', 'Cole', 'Austin', 'Wyatt', 'Garrett', 'Dylan', 'Jake', 'Chase', 'Blake', 'Colton', 'Grayson', 'Caleb', 'Parker', 'Bryce', 'Landon'],
       ['Reynolds', 'Parker', 'Hayward', 'Collins', 'Brooks', 'Sullivan', 'Bradford', 'Caldwell', 'Donovan', 'Ellison', 'Fitzgerald', 'Harmon', 'Jennings', 'Kramer', 'Lowell', 'Maddox', 'Prescott', 'Ramsey', 'Whitaker', 'Yates']],
  JP: [['Ren', 'Sota', 'Haruto', 'Yuto', 'Kaito', 'Riku', 'Hiroto', 'Daiki', 'Kenta', 'Shun', 'Takumi', 'Ryota', 'Yamato', 'Sora', 'Hayato', 'Kosuke', 'Naoki', 'Taiga', 'Yuma', 'Itsuki'],
       ['Sato', 'Nakamura', 'Fujita', 'Ishikawa', 'Kimura', 'Hayashi', 'Matsuda', 'Inoue', 'Kobayashi', 'Takahashi', 'Ogawa', 'Morita', 'Sakamoto', 'Aoki', 'Hasegawa', 'Kondo', 'Murata', 'Nishida', 'Okada', 'Yoshida']],
  MX: [['Santiago', 'Diego', 'Mateo', 'Iker', 'Emiliano', 'Rodrigo', 'Sebastián', 'Leonardo', 'Alejandro', 'Ricardo', 'Fernando', 'Héctor', 'Luis', 'Gael', 'Jesús', 'Arturo', 'Andrés', 'Bruno', 'Iván', 'Omar'],
       ['Herrera', 'Ramírez', 'Castañeda', 'Fuentes', 'Robles', 'Salazar', 'Guerrero', 'Cervantes', 'Ibarra', 'Valdez', 'Escobedo', 'Montoya', 'Treviño', 'Villarreal', 'Zamora', 'Cárdenas', 'Delgadillo', 'Olvera', 'Peralta', 'Quintero']],
  CO: [['Mateo', 'Nicolás', 'Andrés', 'Juan', 'Santiago', 'Sebastián', 'Camilo', 'Felipe', 'Julián', 'Esteban', 'Daniel', 'Alejandro', 'Samuel', 'Tomás', 'David', 'Simón', 'Emilio', 'Martín', 'Jerónimo', 'Miguel'],
       ['Rojas', 'Castro', 'Vargas', 'Mendoza', 'Gómez', 'Restrepo', 'Ospina', 'Cárdenas', 'Arango', 'Duque', 'Valencia', 'Zuluaga', 'Gaviria', 'Londoño', 'Montoya', 'Quintero', 'Salazar', 'Uribe', 'Betancur', 'Cifuentes']],
  AR: [['Franco', 'Nicolás', 'Tomás', 'Joaquín', 'Facundo', 'Matías', 'Santino', 'Bautista', 'Thiago', 'Lautaro', 'Agustín', 'Valentín', 'Ignacio', 'Lucas', 'Gonzalo', 'Ramiro'],
       ['Acosta', 'Benítez', 'Sosa', 'Medina', 'Ferreyra', 'Giménez', 'Ledesma', 'Villalba', 'Aguirre', 'Ríos', 'Peralta', 'Domínguez', 'Ojeda', 'Quiroga', 'Arias', 'Bustos']],
  BE: [['Arnaud', 'Thibault', 'Jens', 'Wout', 'Maxime', 'Lander', 'Robbe', 'Senne', 'Arthur', 'Lucas', 'Jules', 'Victor', 'Simon', 'Cédric'],
       ['Peeters', 'Claes', 'Dubois', 'Maes', 'Wouters', 'Lemmens', 'Janssens', 'Willems', 'Goossens', 'Mertens', 'Lambrecht', 'Hermans', 'Leroy', 'Dumont']],
  DK: [['Oliver', 'Mikkel', 'Emil', 'Rasmus', 'Frederik', 'Mads', 'Jonas', 'Magnus', 'Anton', 'Viktor', 'Christian', 'Asger', 'Tobias', 'Nikolaj'],
       ['Nielsen', 'Holm', 'Lund', 'Kristensen', 'Jørgensen', 'Mortensen', 'Thomsen', 'Dahl', 'Bech', 'Vestergaard', 'Kjær', 'Bundgaard', 'Damgaard', 'Overgaard']],
  FI: [['Eetu', 'Joona', 'Lauri', 'Ville', 'Aleksi', 'Niko', 'Onni', 'Elias', 'Juho', 'Teemu', 'Otto', 'Valtteri', 'Aatu', 'Santeri'],
       ['Korhonen', 'Laine', 'Heikkinen', 'Niemi', 'Mäkelä', 'Virtanen', 'Lehtonen', 'Salminen', 'Koskinen', 'Hämäläinen', 'Järvinen', 'Rantanen', 'Saarinen', 'Lindroos']],
  AT: [['Lukas', 'Jakob', 'Florian', 'Elias', 'Maximilian', 'Tobias', 'Fabian', 'Matthias', 'Raphael', 'Simon', 'Valentin', 'Clemens'],
       ['Gruber', 'Huber', 'Steiner', 'Moser', 'Pichler', 'Hofer', 'Leitner', 'Berger', 'Eder', 'Fuchs', 'Wallner', 'Lechner']],
  CA: [['Liam', 'Noah', 'Félix', 'Owen', 'Nathan', 'Logan', 'Samuel', 'Gabriel', 'Ethan', 'Olivier', 'Xavier', 'Connor', 'Mathieu', 'Brayden'],
       ['Tremblay', 'Gagnon', 'MacLeod', 'Bouchard', 'Côté', 'Pelletier', 'Gauthier', 'Morin', 'Lavoie', 'Fortin', 'Campbell', 'Fraser', 'Desjardins', 'Beaulieu']],
  CN: [['Wei', 'Hao', 'Yifan', 'Zihan', 'Haoran', 'Yuxuan', 'Junjie', 'Tianyi', 'Ruiqi', 'Mingyu', 'Zeyu', 'Bowen'],
       ['Chen', 'Lin', 'Zhang', 'Wang', 'Liu', 'Huang', 'Yang', 'Xu', 'Sun', 'Ma', 'Gao', 'Luo']],
  NZ: [['Hamish', 'Finn', 'Jake', 'Ollie', 'Nikau', 'Tama', 'Lachie', 'Ryder', 'Jonah', 'Blair', 'Callum', 'Rua'],
       ['Burke', 'Harlow', 'Kingi', 'Maxwell', 'Tane', 'Whitaker', 'Ngata', 'Forsyth', 'Gillespie', 'Murdoch', 'Paewai', 'Ruddock']],
  SE: [['Viktor', 'Axel', 'Hugo', 'Linus', 'Elias', 'Oscar', 'Isak', 'Albin', 'Melvin', 'Filip', 'Gustav', 'Anton'],
       ['Lindgren', 'Berg', 'Ekström', 'Sandberg', 'Holmberg', 'Nyström', 'Åberg', 'Forsberg', 'Wallin', 'Sjöberg', 'Engström', 'Lundqvist']],
  CH: [['Noah', 'Jonas', 'Levin', 'Nico', 'Gian', 'Elia', 'Robin', 'Yannick', 'Matteo', 'Luca', 'Dario', 'Silvan'],
       ['Keller', 'Meier', 'Baumann', 'Frei', 'Brunner', 'Gerber', 'Widmer', 'Zürcher', 'Wyss', 'Bachmann', 'Huber', 'Kälin']],
  MY: [['Aiman', 'Irfan', 'Hafiz', 'Danial', 'Haziq', 'Amir', 'Faris', 'Syafiq', 'Iqbal', 'Naim', 'Zharif', 'Akmal', 'Arif', 'Harith'],
       ['Rahman', 'Iskandar', 'Zulkifli', 'Hakimi', 'Ismail', 'Hamzah', 'Jamaluddin', 'Shahrir', 'Rosli', 'Azman', 'Kamaruddin', 'Idris', 'Nordin', 'Yusof']],
  TH: [['Pongsakorn', 'Kittipat', 'Nattawut', 'Thanakorn', 'Chanathip', 'Siwakorn', 'Pichit', 'Teerapat', 'Wuttichai', 'Krit', 'Phakin', 'Anan'],
       ['Srisuk', 'Chaiyaphum', 'Wongsa', 'Rattanakul', 'Thongchai', 'Kaewsri', 'Suksawat', 'Boonmee', 'Charoenrat', 'Phromma', 'Saelim', 'Yodsaeng']],
  IN: [['Arjun', 'Rohan', 'Kabir', 'Aarav', 'Vihaan', 'Ishaan', 'Aditya', 'Dhruv', 'Kunal', 'Neel', 'Rahul', 'Siddharth'],
       ['Mehta', 'Kapoor', 'Iyer', 'Rao', 'Nair', 'Reddy', 'Bhatia', 'Malhotra', 'Desai', 'Joshi', 'Menon', 'Sinha']],
  NO: [['Henrik', 'Emil', 'Sander', 'Marius', 'Jonas', 'Magnus', 'Eirik', 'Sindre', 'Håkon', 'Vetle', 'Tobias', 'Even'],
       ['Solberg', 'Dahl', 'Bakken', 'Haugen', 'Strand', 'Lie', 'Eide', 'Moen', 'Brekke', 'Aune', 'Nygård', 'Tangen']],
  IE: [['Cian', 'Ronan', 'Fionn', 'Eoin', 'Oisín', 'Darragh', 'Seán', 'Cillian', 'Tadhg', 'Conor', 'Ruairí', 'Niall'],
       ['Byrne', 'Doyle', 'Kavanagh', 'Walsh', 'Brennan', 'Fitzpatrick', 'Lynch', 'Molloy', 'Quinlan', 'Regan', 'Tierney', 'Whelan']],
  PL: [['Jan', 'Kacper', 'Mikołaj', 'Tomasz', 'Jakub', 'Filip', 'Szymon', 'Wiktor', 'Bartosz', 'Igor', 'Kamil', 'Oskar'],
       ['Nowak', 'Kowalski', 'Mazur', 'Zieliński', 'Wójcik', 'Kamiński', 'Lewandowski', 'Dąbrowski', 'Pawlak', 'Sikora', 'Wróbel', 'Jabłoński']],
  BG: [['Nikolai', 'Viktor', 'Stefan', 'Martin', 'Georgi', 'Dimitar', 'Ivan', 'Kaloyan', 'Boris', 'Radoslav', 'Aleksandar', 'Yordan'],
       ['Petrov', 'Dimitrov', 'Ivanov', 'Georgiev', 'Todorov', 'Stoyanov', 'Kolev', 'Marinov', 'Angelov', 'Nikolov', 'Yankov', 'Hristov']],
  MC: [['Louis', 'Charles', 'Alexandre', 'Pierre', 'Antoine', 'Hugo', 'Thomas', 'Julien', 'Lorenzo', 'Raphaël', 'Mathis', 'Gabriel'],
       ['Moretti', 'Rossi', 'Fabre', 'Gastaldi', 'Médecin', 'Notari', 'Boéri', 'Pastor', 'Cellario', 'Bellando', 'Marsan', 'Rinaldo']],
  LK: [['Nilan', 'Dilan', 'Arun', 'Kasun', 'Tharindu', 'Ravindu', 'Sahan', 'Chamath', 'Isuru', 'Pasan', 'Lahiru', 'Nuwan'],
       ['Perera', 'Silva', 'Fernando', 'Jayasuriya', 'Wickramasinghe', 'Gunawardena', 'Bandara', 'Dissanayake', 'Herath', 'Rajapaksha', 'Senanayake', 'Wijesinghe']],
  AE: [['Omar', 'Khalid', 'Rashid', 'Saif', 'Hamdan', 'Mansour', 'Sultan', 'Zayed', 'Faisal', 'Majid', 'Ahmed', 'Hamad'],
       ['Al Mansoori', 'Al Nuaimi', 'Al Falasi', 'Al Ketbi', 'Al Shamsi', 'Al Suwaidi', 'Al Hammadi', 'Al Mazrouei', 'Al Dhaheri', 'Al Marzooqi', 'Al Qubaisi', 'Al Zaabi']],
  ZA: [['Keagan', 'Luca', 'Thabo', 'Ruan', 'Jaco', 'Sipho', 'Liam', 'Ethan', 'Kagiso', 'Pieter', 'Wian', 'Lwazi'],
       ['Meyer', 'Botha', 'Dlamini', 'van der Merwe', 'Naidoo', 'Pretorius', 'Mokoena', 'du Plessis', 'Nkosi', 'Coetzee', 'Steyn', 'Khumalo']],
  ID: [['Raka', 'Aditya', 'Dimas', 'Bima', 'Fajar', 'Rizky', 'Arya', 'Galih', 'Ilham', 'Yoga', 'Reza', 'Bayu'],
       ['Pratama', 'Wijaya', 'Santoso', 'Hidayat', 'Saputra', 'Kusuma', 'Nugroho', 'Setiawan', 'Purnomo', 'Hartono', 'Gunawan', 'Siregar']],
  SG: [['Ethan', 'Ryan', 'Jun', 'Marcus', 'Darren', 'Jayden', 'Wei Jie', 'Aaron', 'Isaac', 'Shawn', 'Zhi Hao', 'Daniel'],
       ['Tan', 'Lim', 'Lee', 'Ng', 'Ong', 'Wong', 'Goh', 'Chua', 'Koh', 'Teo', 'Yeo', 'Chan']],
  KR: [['Minjun', 'Jiho', 'Seojun', 'Doyun', 'Hajun', 'Eunwoo', 'Siwoo', 'Jiwon', 'Yejun', 'Junseo', 'Taeyang', 'Hyunwoo'],
       ['Kim', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim', 'Han', 'Shin', 'Seo']],
  PT: [['Duarte', 'Tiago', 'Tomás', 'Afonso', 'Rodrigo', 'Martim', 'Gonçalo', 'Diogo', 'Rafael', 'Francisco', 'Henrique', 'Vasco'],
       ['Costa', 'Pereira', 'Mendes', 'Carvalho', 'Sousa', 'Fonseca', 'Lopes', 'Marques', 'Teixeira', 'Rocha', 'Antunes', 'Pinto']],
  TR: [['Emir', 'Kerem', 'Deniz', 'Arda', 'Burak', 'Can', 'Ege', 'Mert', 'Yusuf', 'Kaan', 'Berk', 'Efe'],
       ['Yılmaz', 'Demir', 'Kaya', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Koç', 'Kurt']]
};
(function () {
  Object.keys(NAME_POOLS).forEach(function (n) {
    if (typeof NAMEGEN !== 'undefined') NAMEGEN[n] = NAME_POOLS[n];
    if (typeof WORLD_NAMES !== 'undefined' && WORLD_NAMES[n]) WORLD_NAMES[n] = NAME_POOLS[n];
  });
})();

/* ---------- names ---------- */
function nmSplit(name) { var p = String(name || '').replace(/ \d+$/, '').split(' '); return { first: p[0] || '', last: p.slice(1).join(' ') }; }
function nmActive(S) {
  var L = (S.drivers || []).concat(S.reserves || [], S.juniors || [], typeof worldPeople === 'function' ? worldPeople(S) : []);
  return L.filter(function (d) { return d && d.name; });
}
function nmHash(S, nat, k) { return hashS(((S.meta && S.meta.nextPersonId) || 0) + ':' + ((S.meta && S.meta.nmCall) || 0) + ':' + (S.season || 0) + ':' + nat + ':' + k); }
genName = function (S, nat, opt) {
  var g = NAMEGEN[nat] || WORLD_NAMES[nat] || NAMEGEN.GB, u = allNames(S), act = {}, k, n;
  S.meta = S.meta || {}; S.meta.nmCall = (S.meta.nmCall || 0) + 1;   /* every call draws differently, also two calls for the same person */
  nmActive(S).forEach(function (d) { if (d.nat === nat) act[nmSplit(d.name).last] = 1; });
  var fl = function (k) { return [g[0][Math.floor(nmHash(S, nat, 'f' + k) * g[0].length) % g[0].length], g[1][Math.floor(nmHash(S, nat, 'l' + k) * g[1].length) % g[1].length]]; };
  if (opt && opt.last) { for (k = 0; k < 40; k++) { n = fl(k)[0] + ' ' + opt.last; if (!u[n] && nmSplit(n).first !== opt.not) return n; } }
  for (k = 0; k < 60; k++) { var x = fl(k); n = x[0] + ' ' + x[1]; if (!u[n] && !act[x[1]]) return n; }   /* a new surname for this nation */
  for (k = 60; k < 120; k++) { var y = fl(k); n = y[0] + ' ' + y[1]; if (!u[n]) return n; }               /* the pool is crowded: just a new name */
  var root = fl(0).join(' '), suffix = 2; while (u[root + ' ' + suffix]) suffix++; return root + ' ' + suffix;
};

/* ---------- families ---------- */
var FAM = { chance: 0.01, gapMin: 1, gapMax: 9, max: 3, oldGap: 8, oldMax: 2, active: 3 };   /* rare on purpose: 1 in 100 new drivers, never more than 3 families racing at once */
function famInit(S) { S.fam = S.fam || { n: 0, f: {} }; return S.fam; }
function famOf(S, d) { return d && d.fam && S.fam && S.fam.f[d.fam] ? S.fam.f[d.fam] : null; }
function famLink(S, a, b, why) {
  var F = famInit(S), id = a.fam && F.f[a.fam] ? a.fam : null;
  if (!id) { id = 'f' + (++F.n); F.f[id] = { sur: nmSplit(a.name).last, nat: a.nat, m: [], s: S.season, why: why || 'born' }; }
  var add = function (d) { if (!d.uid) personId(S, d); d.fam = id; var m = F.f[id].m; if (!m.some(function (x) { return x.u === d.uid; })) m.push({ u: d.uid, n: d.name, age0: d.age, s: S.season }); };
  add(a); add(b); return F.f[id];
}
/* the other members of a driver's family: name, current team or status, older or younger */
function famRelatives(S, d) {
  var f = famOf(S, d); if (!f) return [];
  var all = (S.drivers || []).concat(S.reserves || [], S.juniors || [], S.retired || [], typeof worldPeople === 'function' ? worldPeople(S) : []), by = {};
  all.forEach(function (x) { if (x && x.uid) by[x.uid] = x; });
  return f.m.filter(function (x) { return x.u !== d.uid; }).map(function (x) { var p = by[x.u]; var age = p ? p.age : null; return { name: p ? p.name : x.n, p: p, older: age != null && d.age != null ? age > d.age : x.age0 > d.age }; });
}
function famText(S, d) { var r = famRelatives(S, d); if (!r.length) return ''; return r.map(function (x) { return (x.older ? 'younger brother of ' : 'older brother of ') + x.name; }).join(', '); }
/* families with at least two members still racing */
function famActive(S) { if (!S.fam) return 0; var live = {}; nmActive(S).forEach(function (d) { if (d.fam) live[d.fam] = (live[d.fam] || 0) + 1; }); return Object.keys(live).filter(function (k) { return live[k] >= 2; }).length; }
/* a new driver: about 1 in 100 is the younger brother of a driver of the same nation */
(function () {
  if (typeof newJunior !== 'function') return;
  var nj0 = newJunior;
  newJunior = function (S, age, opt) {
    var j = nj0.apply(this, arguments);
    try {
      if (!S || S.mode !== 'pro' || !j || !j.uid) return j;
      if (hashS('fam:' + j.uid + ':' + S.season) >= FAM.chance || famActive(S) >= FAM.active) return j;
      var cand = nmActive(S).filter(function (d) { return d !== j && d.nat === j.nat && d.age - j.age >= FAM.gapMin && d.age - j.age <= FAM.gapMax && !/ \d+$/.test(d.name) && (!famOf(S, d) || famOf(S, d).m.length < FAM.max); });
      if (!cand.length) return j;
      var big = cand[Math.floor(hashS('famc:' + j.uid) * cand.length) % cand.length], sur = nmSplit(big.name).last;
      var nm = genName(S, j.nat, { last: sur, not: nmSplit(big.name).first });
      if (nmSplit(nm).last !== sur) return j;
      j.name = nm; var f = famLink(S, big, j, 'born');
      if (typeof pushNews === 'function') pushNews(S, { k: 'world', kick: 'FAMILY', s: S.season, r: S.round || 0, head: j.name + ', younger brother of ' + big.name + ', starts racing', sub: 'Another ' + f.sur + ' on the ladder: ' + (j.age) + ' years old, ' + (big.age - j.age) + ' years younger than his brother.' });
    } catch (e) { }
    return j;
  };
})();
/* older careers: at most two pairs who already share a surname and a nation (1 to 8 years apart) become brothers once, the most visible
   first: team-mates in F1, then two F1 drivers, then one in F1, then the rest */
function famMigrate(S) {
  if (!S || S.mode !== 'pro' || S.famV >= 1 || !S.drivers) return;
  S.famV = 1; famInit(S);
  var g = {}, f1 = {}; (S.drivers || []).forEach(function (d) { f1[d.uid] = 1; });
  nmActive(S).forEach(function (d) { if (d.fam || /\d$/.test(d.name)) return; var s = nmSplit(d.name).last; if (!s) return; var k = d.nat + '|' + s; (g[k] = g[k] || []).push(d); });
  var pairs = [];
  Object.keys(g).forEach(function (k) {
    var L = g[k]; if (L.length < 2) return;
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
      var a = L[i].age >= L[j].age ? L[i] : L[j], b = a === L[i] ? L[j] : L[i], gap = a.age - b.age;
      if (gap < 1 || gap > FAM.oldGap) continue;
      var both = f1[a.uid] && f1[b.uid], rank = both && a.team === b.team ? 0 : both ? 1 : (f1[a.uid] || f1[b.uid]) ? 2 : 3;
      pairs.push({ a: a, b: b, rank: rank, gap: gap });
    }
  });
  pairs.sort(function (x, y) { return x.rank - y.rank || x.gap - y.gap; });
  var made = [], used = {};
  pairs.forEach(function (p) { if (made.length >= FAM.oldMax || used[p.a.uid] || used[p.b.uid]) return; used[p.a.uid] = used[p.b.uid] = 1; famLink(S, p.a, p.b, 'found'); made.push([p.a, p.b]); });
  made.forEach(function (x) { if (typeof pushNews === 'function') pushNews(S, { k: 'world', kick: 'FAMILY', s: S.season, r: S.round || 0, head: 'Brothers in racing: ' + x[0].name + ' and ' + x[1].name, sub: 'The ' + nmSplit(x[0].name).last + ' family has two drivers racing, ' + (x[0].age - x[1].age) + ' years apart.' }); });
  return made.length;
}
function famShort(S, d) { var r = famRelatives(S, d); if (!r.length) return ''; return 'Brother: ' + r.map(function (x) { var p = nmSplit(x.name); return p.first.charAt(0) + '. ' + p.last; }).join(', '); }
/* the dossier names the family under the driver's name */
(function () {
  if (typeof pdDriverHTML !== 'function') return;
  var p0 = pdDriverHTML;
  pdDriverHTML = function (r) {
    var h = p0.apply(this, arguments); if (!h) return h;
    try {
      var g = pdGame(r.league), d = r.driver || (r.junior ? (S.juniors || [])[r.index] : g.drivers[r.index]), rel = d ? famRelatives(S, d) : [];
      if (!rel.length) return h;
      var line = '<p class="pd-fam"><b>Racing family</b> ' + rel.map(function (x) { return (x.older ? 'Younger brother of ' : 'Older brother of ') + esc(x.name) + (x.p && x.p.team != null && S.teams[x.p.team] && (S.drivers || []).indexOf(x.p) >= 0 ? ' (' + esc(S.teams[x.p.team].short) + ')' : ''); }).join(' · ') + '</p>';
      var k = h.indexOf('</h2>'); return k >= 0 ? h.slice(0, k + 5) + line + h.slice(k + 5) : h;
    } catch (e) { return h; }
  };
})();
