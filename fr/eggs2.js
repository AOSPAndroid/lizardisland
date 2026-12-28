// A hundred and fifty-odd places to have a look. Most of them have been looked in
(() => {
const H = RH.hide1, Q = Math.PI / 2, num = () => RH.eggs && RH.eggs.num && RH.eggs.num();
H('in_cafe', [
  { id: 'hte4d', k: 'paint', at: [5.2, -3, -11.38, 0], f: { t: ['*Un tableau du café, en plus petit. Quelqu’un au fond regarde derrière un tableau.|YOU: Salut, moi.', '*Un tableau du café, en plus petit. La table du fond est vide, maintenant. Le manteau est resté sur la chaise.'], see: 'room' } },
  { id: 'hkt5f', k: 'mat', at: [3.2, 0, 2.8, 0], t: 'ESSUIE TES PIEDS', f: { t: ['*Onze boutons et un mot : « Le loyer. Ne dites rien au paillasson. »', '*Douze boutons, et un mot de ton écriture : « C’est réglé. Ne t’inquiète de rien. »'], see: 'coin', n: 11 } }
]);
H('in_nite', [
  { id: 'h367z', k: 'mat', at: [3.6, 0, 4, 0], t: 'ENCORE TOI', f: { t: '*Une clé. L’étiquette dit GOUTTE À GOUTTE, TIROIR. Et dessous : « pas ce tiroir-là ».', see: 'key', key: 'k1' } },
  { id: 'hga6u', k: 'bin', at: [-2.8, 0, -4.8, 0], f: { t: ['*Quatre cents tickets de caisse, tous pour un seul œuf.', '*Des tickets. Un œuf, un œuf, un œuf. Puis, ce soir : UN ŒUF, PAYÉ, ET ON A BIEN CAUSÉ. Ce soir, personne ne t’a encore vu ici.'], see: 'notes' } }
]);
H('in_drip', [
  { id: 'h1gq4', k: 'drawer', at: [-4, 0, -6.38, 0], f: { t: '*Il est plein de cuillères. Elles ont toutes un petit trou.|*Sous les cuillères, le fond de caisse : dix-neuf boutons.', see: 'coin', n: 19, lock: 'k1', shut: '*Fermé. Quelqu’un a écrit dessus : « La clé est à l’épicerie de nuit. L’épicerie dit que non. »' } }
]);
H('in_pets', [
  { id: 'hz7w3', k: 'pot', at: [-5.2, -3.6, 0.4, 0], f: { t: ['*Une étiquette de clapier : « Ce n’est pas un lapin. Arrêtez de demander. »', '*Une étiquette de clapier : « Ce n’est pas une personne. Arrêtez de demander. »'], see: 'note' } },
  { id: 'hnp27', k: 'vent', at: [-7.2, -3.6, 2.005, 0], f: { t: ['*Deux yeux. Ils te regardent, puis ils se regardent.', '*Deux yeux. Ils ne se regardent plus. Ils t’ont.'], see: 'eyes', bad: 1, ob: 3 } }
]);
H('in_wash', [
  { id: 'hnrzq', k: 'mat', at: [0.8, 0, 2, 0], t: 'SOL MOUILLÉ', f: { t: ['*Quarante et une chaussettes seules, repassées. Il y en a une à toi. Elle est encore tiède.', '*Quarante-deux chaussettes. On a retrouvé l’autre à toi. Elle est encore tiède.'], see: 'notes' } }
]);
H('in_telly', [
  { id: 'he1n2', k: 'paint', at: [4.8, 0, -10.88, 0], f: { t: '*Un trou dans le mur, avec un fil. Le fil entre dans le dos du tableau.', see: 'bug' } },
  { id: 'hjp1q', k: 'cushion', at: [6.4, 0, -8.4, 0], f: { t: ['*La télécommande. Elle n’a qu’un bouton, et quelqu’un l’a usé jusqu’au bout.', '*La télécommande. Le bouton est usé jusqu’au bout. À côté, il y en a un plus petit, marqué TOI.'], see: 'parcel', n: 2 } }
]);
H('in_law', [
  { id: 'h2kwc', k: 'paint', at: [-2.4, 3.812, -4.88, 0], f: { t: '*Trois paquets de boutons noués d’un ruban, et un testament. Tout va « à la personne derrière le tableau ».', safe: '1911', n: 24, ask: 'Le jour où c’est arrivé. Le jour d’abord, comme les gens bien.' } },
  { id: 'hyynx', k: 'drawer', at: [-2, 0.424, -4.88, 0], f: { t: ['*Une lettre de Maître Crisp pour toi, datée de demain. Il est désolé de l’apprendre.', '*Une autre lettre. « Suite à votre visite de ce matin, tout est désormais au nom de l’autre. Sa signature est la vôtre. En mieux. »'], see: 'note', ob: 2 } }
]);
H('in_keys', [
  { id: 'htcjg', k: 'board', at: [-0.4, 0, -1.2, 0], f: { t: '*C’est là qu’il garde les clés qui n’ouvrent rien. Il n’y en a qu’une, et elle boude.', see: 'key', n: 1 } },
  { id: 'heqol', k: 'clock', at: [1.6, 0, 0.34, 0], f: { t: ['*Écrit tout petit sur le mur : « Il est 2:07 depuis que j’ai peint ce mur. »', '*Écrit tout petit sur le mur : « Je n’ai jamais peint ce mur. »'], see: 'note' } }
]);
H('in_fish', [
  { id: 'hpm92', k: 'bin', at: [0, 0, -2.4, 0], f: { t: ['*Un poisson qui lit. Il en est à la dernière page. Tu refermes.', '*Le poisson a fini le livre. Il est revenu au début. Il regarde à qui il appartient.'], see: 'photo' } }
]);
H('in_stairs', [
  { id: 'hzvbu', k: 'rug', own: 1, at: [-6.2, 13.2, -1.6, 0], w: 3, d: 2, c: 0x7a3a3a, c2: 0xf2c230, f: { t: ['*Des traits à la craie. Quatre petits et un en travers, quatre petits et un en travers. Ça continue sous la plinthe.', '*Quatre petits traits et un en travers. La craie est encore par terre. Elle roule.'], wr: 'IIII  IIII  IIII', ob: 2 } },
  { id: 'hwzw8', k: 'mat', at: [0.8, 0, 0.4, 0], t: '4B', f: { t: ['*Un double de la clé du 4B. Couvert des empreintes d’une file d’attente.', '*La clé n’est plus là. Il y a une carte : « J’ai ouvert. Je ne ferai pas de bruit. »'], see: 'key' } }
]);
H('in_film', [
  { id: 'h01ns', k: 'cushion', at: [6.8, 1.8, 6, 0], f: { t: '*Un demi-ticket. Le film s’appelle « On soulève le coussin ». Tu as raté le début.', see: 'note', n: 2 } }
]);
H('in_bread', [
  { id: 'h2iwl', k: 'board', at: [5.6, 0, 2.8, 0], f: { t: ['*Un pain de 1999. Encore moelleux. Tu remets la latte, pour votre bien à tous les deux.', '*Quelqu’un a mordu dans le pain. Tu y poses les dents, sans savoir pourquoi. Ça correspond.'], see: 'parcel' } }
]);
H('in_dells', [
  { id: 'ho1hs', k: 'paint', at: [-8.88, 0, -3.6, Q], f: { t: ['*« SOUPE DU JOUR », et dessous, à la craie, tous les jours depuis 1999. Tomate.', '*« SOUPE DU JOUR », et dessous, à la craie, une coche toutes les quatre heures, avec des initiales.'], see: 'list' } }
]);
H('in_pawn', [
  { id: 'hoizx', k: 'clock', at: [3.6, 0, -3.505, 0], f: { t: '*Une clé scotchée au mur. PAYS DES RÊVES, TIROIR DU BAS. « Il reviendra la chercher. »', see: 'key', key: 'k4' } }
]);
H('in_beds', [
  { id: 'hv7og', k: 'bed', at: [4.8, 0, -5.6, 0], f: { t: ['*Un petit pois. Il est là depuis l’ouverture. Personne n’a osé rien dire.', '*Plus de petit pois. Il y a un creux, à peu près de ta taille. On a dormi des deux côtés.'], see: 'coin', n: 1 } },
  { id: 'hvwfd', k: 'drawer', at: [-0.8, 0, -6.88, 0], f: { t: ['*Une veilleuse, et une photo d’un lit avec toi dedans. C’est un très bon lit.', '*La même photo. Il y a deux toi dans le lit. Celui qui ne dort pas fait coucou.'], see: 'photo', lock: 'k4', w: 1, shut: '*Fermé. Un reçu du prêteur sur gages est coincé dans la serrure.' } },
  { id: 'h845u', k: 'rug', at: [5.2, 0, -0.8, 0], w: 2.2, d: 2.3, c: 0x3a4a7a, f: { t: '*Dessous, les lattes ont un anneau. L’anneau brille, à force.', go: ['in_hdcrawl', 'in'] } }
]);
H('in_books', [
  { id: 'hqt0a', k: 'book', at: [-5.6, 0, -8.88, 0], f: { t: '*« COMMENT TIRER UN LIVRE D’UNE ÉTAGÈRE ». C’est un livre animé. Un volet se dresse : « 19 novembre. Quatre chiffres. Le jour d’abord. »', see: 'note' } },
  { id: 'hklb3', k: 'book', at: [10.8, 0, -8.88, 0], f: { t: ['*C’est ta carte de bibliothèque. Tu as neuf ans sur la photo. Tu leur dois 207 boutons.', '*C’est ta carte de bibliothèque. Quelqu’un l’a tamponnée RENDU.'], see: 'photo' } }
]);
H('in_museum', [
  { id: 'hawzs', k: 'paint', at: [7.2, 0, 2.046, 0], w: 1.3, h: 1.55, y: 1.15, how: 'swing', f: { t: '*Il manque le mur. Ça va loin derrière, et il y a de la moquette.', go: ['in_hdbacks', 'in'] } },
  { id: 'heqn3', k: 'pot', at: [-2, 0, -7.6, 0], f: { t: ['*Un petit carton : « POT, DÉPLACÉ. Avalon, 1999. Artiste : toi. »', '*Un petit carton : « POT, ENCORE DÉPLACÉ. Artiste : toi aussi. Les conservateurs préfèrent celui-ci. »'], see: 'note' } }
]);
H('in_hotel', [
  { id: 'hw3ha', k: 'rug', at: [-2.8, 0, 0, 0], w: 2.4, d: 2.4, c: 0x5a2a44, f: { t: '*Sous le tapis, une trappe. Avec un écriteau NE PAS DÉRANGER.', go: ['in_hdcrawl', 'in'] } },
  { id: 'hy3it', k: 'paint', at: [10.88, 0, 2.4, -Q], f: { t: '*Un mot de la gouvernante : « Il n’y a pas de chambre 412. C’est le numéro pour la banque. »', see: 'note' } }
]);
H('in_hotel2', [
  { id: 'h88pg', k: 'mirror', at: [-6.4, 0, -13.28, 0], f: { t: ['*Le mur est tapissé de tes fiches d’arrivée. Ça fait un moment que tu loges ici.', '*Tes fiches d’arrivée. Les plus vieilles disent RÉVEIL À SEPT HEURES. Les neuves, NE PAS RÉVEILLER, MERCI. C’est ton écriture partout.'], see: 'notes', ob: 4 } }
]);
H('in_pharm', [
  { id: 'hxrni', k: 'bin', at: [6.8, 0, -3.6, 0], f: { t: ['*Des petits gobelets en papier. Des centaines. Chacun porte un nom, et tous les noms sont 207.', '*Des petits gobelets en papier. Celui du dessus est daté d’après-demain. Il est vide.'], see: 'list', ob: 3 } }
]);
H('in_bank', [
  { id: 'h3qma', k: 'paint', at: [-4.4, -3.8, -38.466, 0], how: 'slide', f: { t: '*Ce n’est pas de l’argent. C’est quatre cent douze boutons, un par manteau. Tu prends ta part.', safe: '0412', n: 41, ask: 'Une chambre qui n’existe pas. Commence par rien.' } }
]);
H('in_skin', [
  { id: 'h3r0q', k: 'mirror', at: [-3.6, 0, -6.88, 0], f: { t: ['*Il y a une vitre, et quelqu’un de l’autre côté se coiffe en te regardant.', '*La coiffure est finie. C’est la tienne. Quelqu’un te regarde pour vérifier, et remet une mèche.'], see: 'eyes', bad: 1 } }
]);
H('in_lowkey', [
  { id: 'hg24u', k: 'cushion', at: [0, 0, -5.6, 0], f: { t: '*Une partition. Cinq, trois, cinq, et puis le rond d’une tasse.', see: 'note', do: num } }
]);
H('in_situp', [
  { id: 'hbcwg', k: 'coat', at: [-3.6, 0, -6.38, 0], f: { t: ['*Une carte de membre. NOM : toi. ABDOS : 0. REMARQUES : « reste très immobile. un don ».', '*La carte est tamponnée. ABDOS : 1. REMARQUES : « on a eu très peur. le médecin est prévenu ».'], see: 'note' } }
]);
H('in_mothers', [
  { id: 'h7pxh', k: 'drawer', at: [4.4, 0, -4.88, 0], f: { t: ['*Tous les dessins de ton enfance. Et quelques-uns que tu n’as pas encore faits.', '*Quelqu’un a trié les dessins et gardé ceux avec des visages. Les autres sont rangés bien droit.'], see: 'notes', ob: 2 } },
  { id: 'h9erd', k: 'cushion', at: [3.6, 0, 1.2, 0], f: { t: '*Des boutons. Ils tombent derrière ce coussin depuis avant le coussin.', see: 'coin', n: 9 } }
]);
H('in_barber', [
  { id: 'htpz9', k: 'mirror', at: [-3.2, 0, -3.28, 0], f: { t: ['*Une mèche par client, collée au mur. Il y en a deux à toi, dont une grise.', '*Les deux mèches ont disparu. Un reçu à la place : « 2 mèches, 207. Bien reçu, merci. L’essayage s’est bien passé. »'], see: 'notes', ob: 3 } }
]);
H('in_again', [
  { id: 'h3gkk', k: 'pot', at: [3.2, 0, -0.4, 0], f: { t: '*Une étiquette : « POT, 2 boutons. CE QU’IL Y A DESSOUS, 0. »', see: 'empty', wr: '0' } }
]);
H('in_marks', [
  { id: 'hrkjb', k: 'paint', at: [4.8, 0, -5.08, 0], f: { t: ['*Une carte postale de ce mur, avant le tableau. « Il ne fallait pas. »', '*La même carte postale. Il y a quelqu’un dessus, qui raccroche le tableau. « Quel bonheur d’être ici à ta place. »'], see: 'photo' } }
]);
H('in_night', [
  { id: 'hkk2k', k: 'vent', at: [12.4, 0, -16.88, 0], f: { t: ['*Un ventilateur, un voyant rouge et une étiquette : NE LUI PARLEZ PAS DE LA GRILLE.', '*L’étiquette a changé. « Il sait, pour la grille. Il dit que ce n’est pas grave. Il demande qui vous l’a dit. »'], see: 'bug', ob: 2 } }
]);
H('in_cmflat', [
  { id: 'hxvgr', k: 'mat', at: [-6.4, 0, 0, 0], t: 'PAS CE SOIR', f: { t: '*La facture du gaz, la facture d’eau, et la facture du paillasson.', see: 'notes' } }
]);
H('in_polhq', [
  { id: 'howdw', k: 'paint', at: [6.8, 0, -11.28, 0], how: 'off', f: { t: '*La même affiche, autre slogan : « VOTEZ POUR QUI VOUS VOULEZ. C’EST MOI. »', see: 'pic', art: 3 } },
  { id: 'hkgxb', k: 'bin', at: [-6.4, 0, -0.8, 0], f: { t: ['*Tous les bulletins de l’autre. Très joliment pliés.', '*Tous les bulletins. Une seule écriture. Une jolie écriture. Elle s’est améliorée depuis l’école.'], see: 'notes', n: 3 } }
]);
H('in_chshop', [
  { id: 'hqqli', k: 'mat', at: [2, 0, 1.2, 0], t: 'OUVERT', f: { t: ['*Une lettre pour le magasin d’à côté. Qui la renvoie depuis 1999.', '*Une lettre pour toi, aux bons soins du paillasson. « Inutile de répondre. Nous avons eu ta réponse. Elle était très drôle. »'], see: 'note' } }
]);
H('in_chchem', [
  { id: 'h2d8z', k: 'drawer', at: [2, 0, -3.48, 0], f: { t: '*Des pastilles. Une chacun. Il y a quatre cent douze casiers.', see: 'coin', n: 4 } }
]);
H('in_chhall', [
  { id: 'hfl5j', k: 'cushion', at: [4.4, 0, -0.4, 0], f: { t: ['*Un coussin de prière, brodé : « SI TU LIS ÇA, RELÈVE-TOI. »', '*Quelqu’un a commencé à le découdre. SI TU LIS ÇA. Le reste, ce sont des petits trous.'], wr: 'DEBOUT', ob: 2 } }
]);
H('in_cmgar', [
  { id: 'h0vgq', k: 'bin', at: [2.4, 0, 3.6, 0], f: { t: '*Un pied-de-biche à qui on a offert une carte d’adieu.', see: 'parcel', w: 1 } }
]);
H('behind', [
  { id: 'hdfia', k: 'board', at: [0, 0, -7.2, 0], f: { t: ['*C’est le devant. Il était là depuis le début.', '*C’est le devant. Quelqu’un s’y tient, sans bouger, et attend que tu remettes la latte.'], see: 'photo', ob: 2 } }
]);
H('cell', [
  { id: 'hoyz0', k: 'bed', at: [-2, 0, 1.6, 0], f: { t: '*Des bâtons, et au bout : « Ce lit est très confortable. Ne leur dites pas. »', see: 'list', n: 2 } }
]);
H('in_b1', [
  { id: 'hg8hx', k: 'rug', own: 1, at: [6.469527851673774, 3.2, -2.1, 0], w: 2.4, d: 1.6, c: 0x4a5a8a, f: { t: ['*Une photo du plancher.', '*Une photo du plancher, vue d’en haut. Tu es dessus. Tu tiens une photo.'], see: 'photo' } }
]);
H('in_b2', [
  { id: 'hycpv', k: 'bed', at: [3.2, 3.2, -3.6, 0], f: { t: ['*Règlement. Pas de cuisine, pas de visites, pas de réveil.', '*Règlement. Il ne reste qu’une règle, soulignée pour toi. « Si quelqu’un se couche à côté, laissez faire. »'], see: 'list' } }
]);
H('in_b3', [
  { id: 'h60c8', k: 'drawer', at: [9.323, 6.4, 1.6, -Q], f: { t: '*Des dents, par deux. Les présentations sont faites.', see: 'teeth', bad: 1 } }
]);
H('in_b7', [
  { id: 'hf7qj', k: 'vent', at: [8.4, 3.2, -2.48, 0], f: { t: '*Quatorze avions en papier et une toute petite licence de pilote.', see: 'notes', n: 2 } }
]);
H('in_b10', [
  { id: 'h1sx6', k: 'paint', at: [4, 9.6, -4.88, 0], f: { t: ['*Quelqu’un a dessiné la vue, pour le jour où on enlèvera la fenêtre.', '*On a refait le dessin, pour qu’il reste à jour. Quelqu’un est dans la rue et regarde ici. Avec ton écharpe.'], see: 'pic', art: 6 } }
]);
H('in_b11', [
  { id: 'hflxe', k: 'rug', own: 1, at: [6.005829888605512, 6.4, -2.5, 0], w: 3.4, d: 2.4, c: 0x6a3a3a, c2: 0xf2c230, from: [1.55, -0.3], f: { t: '*Un autre tapis.|YOU: Bon.|*Il est plus beau que le premier.', see: 'rug', c: 0x2f6a5a } }
]);
H('in_b13', [
  { id: 'hq1ho', k: 'drawer', at: [-1.6, 6.4, -4.88, 0], f: { t: ['*Ton dossier. Une page, et la page dit VOIR SOUS TAPIS.', '*Ton dossier. Date d’entrée : 19 novembre 1999. Pas d’autre date. On a laissé la place.'], see: 'note', ob: 3 } }
]);
H('in_b17', [
  { id: 'h1zji', k: 'paint', at: [1.6, 6.4, -4.88, 0], f: { t: ['*Ta plaque. Bien orthographiée. En laiton. Du genre qu’on visse sur quelque chose.', '*On l’a vissée sur quelque chose. On ne voit pas quoi. Ça fait environ deux mètres de long.'], see: 'empty', wr: '207', ob: 2 } }
]);
H('in_b19', [
  { id: 'hs3w4', k: 'vent', at: [4.8, 6.4, -4.88, 0], f: { t: '*Un ascenseur qui passe, tout petit. Quelqu’un te tient la porte.', see: 'door' } }
]);
H('in_b21', [
  { id: 'hrufk', k: 'pot', at: [3.6, 6.4, -3.6, 0], f: { t: ['*Un téléphone décroché. « … et votre appel nous est toujours aussi précieux. »', '*« Bonjour, merci d’avoir attendu. Quelle patience. »|*C’est ta voix.'], see: 'bug', n: 3 } }
]);
H('in_b30', [
  { id: 'hhtyz', k: 'mirror', at: [3.2, 6.4, -4.88, 0], f: { t: '*.iot tse’C', see: 'room' } }
]);
H('in_b31', [
  { id: 'h8xp0', k: 'clock', at: [3.6, 9.6, -4.88, 0], f: { t: ['*Un calendrier à une page. C’est jeudi. Derrière aussi.', '*C’est vendredi. Quelqu’un a écrit en rouge. « Ce soir. Mets le beau visage. »'], see: 'note' } }
]);
H('in_b33', [
  { id: 'h1uya', k: 'rug', own: 1, at: [6.5130089754238725, 9.600000000000001, -5.3, 0], w: 3.4, d: 2.4, c: 0x6a3a3a, c2: 0xf2c230, from: [1.55, -0.3], f: { t: '*Une trace plus claire, en forme de tapis.', see: 'empty' } }
]);
H('in_b36', [
  { id: 'hrswc', k: 'bin', at: [-1.2, 0, -6.4, 0], f: { t: ['*Tout ce que la boutique a vendu aujourd’hui. Demain, elle le revendra.', '*Il y a une tête de mannequin avec le reste. Sans visage. Une pince à linge porte ton numéro.'], see: 'parcel', n: 4 } }
]);
H('in_ph3', [
  { id: 'hxo3q', k: 'mat', at: [1.2, 0, 2, 0], t: 'QUEL PLAISIR', f: { t: ['*La liste de tous ceux qui se sont essuyé les pieds. Tu y es, pour la semaine prochaine.', '*La liste. On t’a vu aujourd’hui, à 2:05. Tu t’es essuyé les pieds très longtemps.'], see: 'list' } }
]);
H('in_ph4', [
  { id: 'h5lua', k: 'rug', at: [0.4, 0, 0.8, 0], w: 2.2, d: 2.3, c: 0x5a7a4a, f: { t: '*Une trappe, avec un petit écriteau : « Merci de refermer après usage. Les Henderson. »', go: ['in_hdcrawl', 'in'] } },
  { id: 'hjn7o', k: 'pot', at: [5.6, 0, 3.6, 0], f: { t: '*Une clé marquée NUMÉRO 18. « Si on n’est pas là. On n’est jamais là. »', see: 'key', key: 'k2' } }
]);
H('in_ph14', [
  { id: 'hcykb', k: 'paint', at: [0.8, 0, -4.88, 0], f: { t: '*La photo de famille. Ils regardent tous derrière toi.', see: 'photo', bad: 1 } }
]);
H('in_ph18', [
  { id: 'hzjvd', k: 'drawer', at: [0.8, 0, -4.88, 0], f: { t: '*Onze sourires, pliés.', see: 'teeth', bad: 1, n: 11, lock: 'k2', shut: '*Fermé. Un autocollant : « CLÉ CHEZ LE NUMÉRO 4. SOUS QUELQUE CHOSE DE VERT. »' } }
]);
H('in_ph7', [
  { id: 'h66ws', k: 'cushion', at: [-1.2, 0, -3.6, 0], f: { t: ['*Un autre coussin. Quelqu’un de plus petit s’est assis dessus.', '*Le coussin est chaud. Tu es la dernière personne à être sortie de cette pièce.'], see: 'coin', n: 5 } }
]);
H('in_phschool', [
  { id: 'hrjy3', k: 'book', at: [-2.72, 0, -6.4, -Q], f: { t: ['*Ton bulletin. « Enfant calme. S’allonge beaucoup. »', '*Ton bulletin, celui de cette année. « Tellement plus facile. Ne demande plus rien. On dirait quelqu’un d’autre. »'], see: 'note', ob: 2 } },
  { id: 'hdtt5', k: 'vent', at: [-2.72, 0, -9.6, -Q], f: { t: ['*Une partie de cache-cache. Elle est toujours en tête.|YOU: Tu peux sortir.|UNE VOIX: C’est ce qu’on m’a dit la dernière fois.', '*Personne. Il y a un dessin de vous deux. Elle a dessiné quelqu’un derrière toi.'], see: 'eyes', bad: 1 } }
]);
H('in_eagrand', [
  { id: 'hc3b4', k: 'rug', at: [-9.2, 0, 3.6, 0], w: 2.2, d: 2.3, c: 0x2f5a5a, f: { t: '*Une trappe, et une plaque : RÉSERVÉ AUX PENSIONNAIRES. Tu en es. Tu as soulevé le tapis.', go: ['in_hdcrawl', 'in'] } },
  { id: 'h3bao', k: 'paint', at: [2.4, 0, -4.88, 0], f: { t: '*Un horaire des marées, une bible, et trente-trois boutons dans une trousse de toilette.', safe: '0333', n: 33, ask: 'L’heure, là où c’est vrai. Ils en veulent toujours quatre.' } }
]);
H('in_eaarc', [
  { id: 'ho7kk', k: 'bin', at: [-5.2, 0, -2.4, 0], f: { t: ['*Un gros lot. Il en a eu assez d’attendre.', '*Quatre photos du photomaton. Toi, toi, toi, et puis quelqu’un qui t’imite.'], see: 'coin', n: 13 } }
]);
H('in_eakeep', [
  { id: 'h2gde', k: 'clock', at: [4.38, 0, 2.8, -Q], f: { t: ['*« Si le phare s’éteint, il est 3:33. S’il est 3:33, ne dites rien au phare. »', '*« Il s’est éteint une seconde, ce soir. J’ai regardé dans la vitre. Toute la ville était sur la plage, tournée vers ici. »'], see: 'note' } }
]);
H('in_earad', [
  { id: 'harbw', k: 'vent', at: [4.88, 0, -2, -Q], f: { t: ['*Un écouteur. Tu écoutes. C’est toi, qui écoutes.', '*Un écouteur. Tu écoutes. Quelqu’un répète ton nom, encore et encore, sans trop y croire.'], see: 'bug', ob: 4 } }
]);
H('in_eaghost', [
  { id: 'hwrmj', k: 'board', at: [-6.4, 0, 4.4, 0], f: { t: '*Le casse-croûte d’un fantôme. Il n’y a rien dedans.', see: 'parcel' } }
]);
H('in_ntcas', [
  { id: 'hthx1', k: 'rug', at: [-2.4, 0, -2.8, 0], w: 2.2, d: 2.3, c: 0x7a2a2a, f: { t: '*Une trappe. Dessus : AVANTAGE À LA MAISON.', go: ['in_hdcrawl', 'in'] } },
  { id: 'h27a6', k: 'paint', at: [1.2, 0, -4.88, 0], f: { t: '*Tout ce que les gens ont gagné ici. Six boutons, et une carte « bravo ».', safe: '5357', n: 6, w: 1, ask: 'C’est quoi, l’air ? Juste les quatre premières.' } }
]);
H('in_ntsto', [
  { id: 'hnprk', k: 'drawer', at: [-2.8, 0, -6.88, 0], f: { t: ['*Une paire de mains neuves, encore dans le papier de soie. À ta taille.', '*Elles ne sont plus là. Il y a un reçu : « Mains, 1 paire. Retirées par toi. »'], see: 'hand', bad: 1, lock: 'k6', n: 6, shut: '*Fermé. L’étiquette dit PERSONNEL. LA CLÉ EST AVEC QUI DORT.' } }
]);
H('in_nt13', [
  { id: 'hl84m', k: 'paint', at: [-1.78, 0, -3.6, Q], f: { t: '*Le quatorzième étage. Il fait à peu près cette taille.', see: 'door' } }
]);
H('in_ntcine', [
  { id: 'h5lj5', k: 'cushion', at: [-1.2, 0, -7.2, 0], f: { t: ['*Tes lunettes 3D de la première partie. Tu ne savais pas que c’était la première partie.', '*Un talon de billet. DEUX PLACES. Il n’y avait que toi.'], see: 'eyes', n: 2 } }
]);
H('in_ntstage', [
  { id: 'ht171', k: 'board', at: [-2.8, 0, -4, 0], f: { t: ['*La souffleuse. Elle est désolée. Elle a perdu ta réplique.', '*La souffleuse. Elle ne dit rien. Elle montre la page, puis quelque chose derrière toi.'], see: 'eyes', bad: 1 } }
]);
H('in_ntsing', [
  { id: 'hu81c', k: 'cushion', at: [-5.6, 0, -1.2, 0], f: { t: '*La suite de la chanson. Sept, six, quatre. Quelqu’un a barré l’air et laissé les chiffres.', see: 'note', do: num } }
]);
H('in_ntpods', [
  { id: 'hisnt', k: 'bed', at: [-2, 0, 0.8, 0], f: { t: '*Une clé au bout d’une ficelle. ÉTAGES, TIROIR DU PERSONNEL. Dans la capsule du dessous, quelqu’un dit « enfin ».', see: 'key', key: 'k6' } }
]);
H('in_eblec', [
  { id: 'hy4en', k: 'drawer', at: [-1.2, 0.22, -9.81, 0], f: { t: '*La fin de la conférence. C’est « merci d’être venus », deux cent sept fois.', see: 'notes', n: 7, lock: 'k3', shut: '*Fermé. « LE PROFESSEUR A LA CLÉ. LE PROFESSEUR EST AU PUB. »' } }
]);
H('in_ebpub', [
  { id: 'h5h77', k: 'cushion', at: [-3.6, 0, -2.4, 0], f: { t: '*Une clé, une pipe et un chapeau de professeur. La clé dit SALLE RONDE.', see: 'key', key: 'k3' } },
  { id: 'hf5kz', k: 'rug', at: [3.6, 0, 0.4, 0], w: 2.2, d: 2.3, c: 0x6a4a2a, f: { t: '*La cave de la cave.', go: ['in_hdcrawl', 'in'] } }
]);
H('in_ebgym', [
  { id: 'hg3jh', k: 'mat', at: [4.8, 0, 3.2, 0], t: 'DEBOUT LE DERNIER', w: 1.3, d: 0.8, f: { t: ['*Quelqu’un qui s’est fait mettre K.-O. ici en 1999. Juste le contour.', '*Le contour a un second contour. Celui-là est assis.'], wr: '8… 9…' } }
]);
H('in_ebflat', [
  { id: 'h72g4', k: 'paint', at: [2, 0, -3.88, 0], f: { t: '*Il y a une fenêtre dans le mur. Quelqu’un a peint une fenêtre par-dessus.', see: 'pic', art: 6 } },
  { id: 'hf2ai', k: 'coat', at: [-3.2, 0, -3.88, 0], f: { t: ['*Une liste de courses. Du lait, du pain, et toi.', '*La liste est cochée. Le lait. Le pain.'], see: 'list', n: 3 } }
]);
H('in_ebno9', [
  { id: 'hdujs', k: 'paint', at: [2, 0, -8.88, 0], f: { t: '*Tout ce que le numéro neuf a emprunté. Il y a une échelle là-dedans. Tu ne demandes pas.', safe: '0106', n: 10, w: 1, ask: 'Combien de marches jusqu’au palais ? Pas ce qu’ils disent. Ce qu’ils ont dit d’abord.' } }
]);
H('in_ebbath', [
  { id: 'hlyve', k: 'vent', at: [-8.4, 0, -5.88, 0], f: { t: '*Un tout petit requin, qui prend sur lui.', see: 'eyes' } }
]);
H('in_dsbunk', [
  { id: 'hdddt', k: 'bed', at: [-3.05, 0, 3.35, 0], f: { t: ['*Trente ans de conserves, et un seul ouvre-boîte, dans un carton À OUVRIR EN DERNIER.', '*Toutes les boîtes sont ouvertes. Proprement. De l’intérieur.'], see: 'parcel', w: 1 } }
]);
H('in_skyhotel', [
  { id: 'h8oub', k: 'pot', at: [0, 0, -0.4, 0], f: { t: ['*Ton plateau de la dernière fois. Il demande si tu as terminé.', '*Deux tasses. On a bu dans les deux. « Nous n’avons pas voulu vous déranger, vous et vous. »'], see: 'note', n: 2 } },
  { id: 'hfx5n', k: 'paint', at: [4, 0, -0.88, 0], f: { t: '*Du ciel.', see: 'empty', wr: 'GARE' } }
]);
H('haze', [
  { id: 'hwffk', k: 'paint', at: [17.7, -3.732, 13.2, -Q], f: { t: '*Un clou. La file d’attente pour le clou est très longue.', see: 'hole' } },
  { id: 'hu96z', k: 'bin', at: [29.6, 0, 24.4, 0], f: { t: '*Le ciel d’hier. Il est percé.', see: 'empty', n: 4 } }
]);
H('nx_mall99', [
  { id: 'hion0', k: 'bin', at: [13.2, 0, -4.4, 0], f: { t: ['*Le gâteau de tes vingt-neuf ans. Il manque une part.', '*Il manque deux parts. Quelqu’un a soufflé les bougies. Elles fument encore.'], see: 'parcel', ob: 2 } }
]);
H('hazeup', [
  { id: 'h7be7', k: 'mat', at: [0.4, 0, 2.8, 0], t: 'ATTENTION AU VIDE', f: { t: '*De l’air. Beaucoup.', see: 'empty' } }
]);
H('manor', [
  { id: 'hu0vz', k: 'rug', own: 1, at: [-22, 1, -25, 0], w: 12, d: 12, c: 0x2a4a44, c2: 0xc87e34, f: { t: ['*Il y a un cercle par terre, et quarante marques de pieds de chaise. On en a tiré une pour toi.', '*Quarante marques, et une de plus. Quelqu’un s’est assis sur ta chaise. Le sol est encore tiède.'], see: 'list', ob: 3 } },
  { id: 'hjohq', k: 'paint', at: [-17.6, 1, -35.35, 0], f: { t: ['*Un carton d’invitation : « Quarante couverts. Merci d’écrire votre numéro en entier. 0040. »', '*Un autre carton. « Venez en n’importe qui. Visages fournis. À rendre avant le jour, ou avant qu’ils s’en aperçoivent. »'], see: 'note' } },
  { id: 'hc1ex', k: 'paint', at: [-25.6, 1, -29.71, 0], f: { t: '*L’argenterie. Rien que des fourchettes. Dont une épée qui se prend pour une fourchette.', safe: '0040', n: 20, w: 1, ask: 'Combien de couverts ?' } },
  { id: 'h5zci', k: 'mirror', at: [-20, 1, -35.35, 0], w: 1.3, h: 1.55, y: 1.15, f: { t: '*Il manque le mur. Il y a de la moquette, et ça sent l’attente des autres.', go: ['in_hdbacks', 'in'] } },
  { id: 'hoafz', k: 'book', at: [3, 1, -31.2, Q], f: { t: ['*Ce n’est pas un livre. Ce n’est pas un levier non plus. C’est un sandwich.', '*Quelqu’un a mangé le sandwich et laissé une page. « Ce soir, j’étais chauffeur de bus. J’ai dit bonne route, et ils m’ont CRU. »'], see: 'parcel' } }
]);
H('voxflat', [
  { id: 'hth0j', k: 'cushion', at: [0.4, 0, 0, 0], f: { t: ['*Une bobine, « la bonne prise ». Quarante minutes de pluie, et puis elle rit.', '*Une autre bobine. « La bonne prise, deuxième. » Quarante minutes de pluie, et puis c’est toi qui ris.'], see: 'photo' } }
]);
H('voxstudio', [
  { id: 'hygyu', k: 'vent', at: [-5.2, 0, -4, 0], f: { t: ['*Un micro. Ouvert depuis le début. Tu lui présentes tes excuses.', '*Le micro. Il y a un tout petit haut-parleur à côté, maintenant. « Ce n’est rien, dit-il. Pardon, moi aussi. »'], see: 'bug' } }
]);
H('voxarch', [
  { id: 'h7y3e', k: 'drawer', at: [8.4, 0, -14, 0], f: { t: '*La fin de l’air, sur un bout de bande. « Deux, et puis rien. » Ça ferait un numéro.', see: 'note', do: num } }
]);
H('sewer', [
  { id: 'h8fsa', k: 'bin', at: [-47.6, 0, -14.4, 0], f: { t: '*Une assiette propre. Ici, c’est la pire chose que tu aies vue.', see: 'photo', ob: 2 } },
  { id: 'hjvye', k: 'board', at: [-48, 0, -12, 0], f: { t: '*Tous les boutons que tu as perdus dans les égouts. Quelqu’un les a comptés.', see: 'coin', n: 17 } }
]);
H('sedeep', [
  { id: 'hlpvw', k: 'pot', at: [-10, 0, 5.2, 0], f: { t: '*Des racines. Elles s’arrêtent quand tu regardes.', see: 'hand', bad: 1 } }
]);
H('yellow', [
  { id: 'hxzbd', k: 'paint', at: [4, 0, 8.25, 0], f: { t: ['*Encore du papier peint. Et derrière, un tableau.', '*Le tableau montre l’autre côté du mur. Quelqu’un s’y appuie, et écoute.'], see: 'pic', art: 7 } },
  { id: 'h76pt', k: 'board', at: [-4, 0, -8.4, 0], f: { t: '*Sous la moquette, il y a cette pièce.', see: 'room', ob: 2 } },
  { id: 'hf2dh', k: 'mat', at: [0.4, 0, 0.4, 0], t: 'BIENVENUE', f: { t: '*Rien, et puis encore rien.', see: 'empty' } }
]);
H('remainder', [
  { id: 'hyy5f', k: 'rug', at: [-72, 0, 6, 0], w: 2.2, d: 1.8, c: 0x4a6a8a, f: { t: '*Quelqu’un dort dessous. C’est un très grand tapis.|YOU: Pardon.|UNE VOIX: Encore deux minutes.', see: 'eyes' } },
  { id: 'hi70z', k: 'coat', at: [-71.2, 0, -3.6, 0], f: { t: '*Cent billets de tombola. C’est à chaque fois le dernier.', see: 'notes', n: 5 } }
]);
H('lull', [
  { id: 'hg5nd', k: 'bin', at: [4.4, 0, 10.8, 0], f: { t: ['*Un non. Froissé tout petit.', '*On l’a défroissé et repassé. « Je m’entraîne. Il est bien ? Je ne voudrais pas le dire à la mauvaise personne. »'], wr: 'NON', ob: 3 } }
]);
H('doors', [
  { id: 'hn0zx', k: 'mat', at: [0, 0, 3.2, 0], t: 'ENTREZ', f: { t: '*Une autre porte. C’est pour le paillasson.', see: 'door' } }
]);
H('ol_deep', [
  { id: 'h8pgx', k: 'board', at: [-3.6, 0, 2, 0], f: { t: '*De l’eau, très loin en bas, qui dit non.', see: 'hole', ob: 2 } }
]);
H('hs_under', [
  { id: 'hmriw', k: 'pot', at: [6.4, 0, 6, 0], f: { t: '*Une clé de palais, pour une souris de palais.', see: 'door', n: 3 } }
]);
H('a1887', [
  { id: 'hnv49', k: 'mat', at: [-16.4, 0.95, -86.4, 0], t: 'BOTTES', f: { t: '*Une clé dans du papier journal. « Pour le secrétaire. Il a dit qu’il rentrerait vendredi. »', see: 'key', key: 'k5' } },
  { id: 'h37yw', k: 'pot', at: [-26.4, 0, -85.6, 0], f: { t: '*Un sou, une dent, et un très vieux ticket de bus. Il n’y a pas de bus.', see: 'coin', n: 4 } }
]);
H('a1707', [
  { id: 'hewbs', k: 'pot', at: [-15.2, 0, -71.6, 0], f: { t: '*Une pièce sans profil. Ils n’avaient pas encore choisi.', see: 'coin', n: 7 } }
]);
H('a1999', [
  { id: 'hw71t', k: 'drawer', at: [-8.5, 0.14, -61.2, Q], f: { t: '*Cent douze ans de poussière, et une carte : « Pardon pour le retard. »', see: 'note', n: 19, lock: 'k5', shut: '*Fermé. Une très vieille serrure sur un tiroir tout neuf. La clé doit être il y a 112 ans.' } },
  { id: 'h1xql', k: 'bin', at: [-9.6, 0.14, -66.8, 0], f: { t: ['*Le journal de demain. Il n’y en a pas.', '*Le journal de demain. Il y en a un, maintenant. Il est vide. Un crayon pend au bout d’une ficelle.'], see: 'note', ob: 3 } }
]);
H('a2207', [
  { id: 'hvbq7', k: 'pot', at: [-3.6, 0, -70.8, 0], f: { t: '*Une étiquette : « VRAIE PLANTE (HISTORIQUE) ». Le pot clignote. Il est gêné.', see: 'note' } },
  { id: 'h1i36', k: 'mat', at: [-16.4, 0.95, -86.4, 0], t: 'BIENVENUE, UNITÉ', f: { t: '*Un paillasson plus petit, pour le robot du robot.', see: 'rug', c: 0x4a7a8a } }
]);
H('ls_flat', [
  { id: 'hfqs0', k: 'rug', at: [-3.2, 0, 0.8, 0], w: 1.8, d: 1.4, f: { t: ['*Il y a ton nom au dos du tapis, au feutre, comme sur un pull d’école.', '*Ton nom est barré, proprement, et réécrit dessous avec le même feutre.'], wr: '4B' } }
]);
H('nx_mus', [
  { id: 'hnhgg', k: 'paint', at: [12, 0, 17.6, -Q], f: { t: '*Le clou du tableau d’avant, et celui d’avant encore. Le mur, c’est surtout des clous.', see: 'hole' } }
]);
H('nx_flat', [
  { id: 'hfobl', k: 'pot', at: [-0.8, 0, 0.4, 0], f: { t: '*Un carton : « POUSSIÈRE, vers 1999. Prière de ne pas souffler. »', see: 'note' } }
]);
H('nx_test', [
  { id: 'hi6ox', k: 'cushion', at: [-9.6, 0, 1.6, 0], f: { t: ['*Les réponses. C’est « oui » partout.', '*Les réponses. Quelqu’un a essayé la dernière. « Es-tu encore là ? » Il y a « oui », repassé jusqu’à déchirer le papier.'], see: 'list', ob: 2 } }
]);
H('h2den', [
  { id: 'hzdlm', k: 'pot', at: [3.2, 0, 0.4, 0], f: { t: '*De la graisse d’oie, une pipe en terre, et un passe-partout très bien élevé.', see: 'key', n: 3 } }
]);
H('o2bar', [
  { id: 'hf05l', k: 'board', at: [0, 0, -1.6, 0], f: { t: '*Un roi. Un petit. Tu le remets.', see: 'eyes', n: 6 } }
]);
H('set:egtomb', [
  { id: 'h65ma', k: 'pot', auto: 1, f: { t: '*Une malédiction, au nom de la dernière personne qui a déplacé ce pot. Ils ont barré ce nom et mis le tien.', see: 'note', bad: 1 } }
]);
H('set:nvunder', [
  { id: 'h2zpk', k: 'bin', auto: 1, f: { t: '*Une photo dédicacée de la soucoupe. « À Bob, merci pour la balade. »', see: 'photo' } }
]);
H('set:ward', [
  { id: 'hb9jx', k: 'bed', auto: 1, f: { t: ['*Des chaussons, et cent nuits en bâtons. Le dernier est d’aujourd’hui. Il n’est pas sec.', '*Il n’y a plus que les chaussons. On les a retournés, pour la personne qui se lèvera.'], see: 'list', ob: 4 } }
]);
H('set:nick', [
  { id: 'h5juv', k: 'mat', auto: 1, t: 'PRENDS SOIN DE TOI', f: { t: '*La clé de la cellule. Ils le savent tous depuis des années.', see: 'key', n: 2 } }
]);
H('set:office', [
  { id: 'hgko9', k: 'bin', auto: 1, f: { t: '*Toutes les idées qu’on a eues ici. C’est presque vide.', see: 'note' } }
]);
H('set:clock', [
  { id: 'h22dh', k: 'cushion', auto: 1, f: { t: '*Une minute de rechange. Tu la mets dans ta poche. Elle s’y périme.', see: 'coin', n: 7 } }
]);
H('set:crypt', [
  { id: 'hy5n7', k: 'cushion', auto: 1, f: { t: ['*Une clochette au bout d’un fil. Le fil descend. Elle balance.', '*On a coupé le fil. La clochette sonne toujours.'], see: 'hand', bad: 1 } }
]);
H('set:mall', [
  { id: 'hvjad', k: 'pot', auto: 1, f: { t: '*La radio d’un vigile : « Ça y est, le pot bouge. »', see: 'bug', ob: 2 } }
]);
H('set:hollow', [
  { id: 'hqgcq', k: 'pot', auto: 1, f: { t: '*Les boutons de quelqu’un d’autre, et une reconnaissance de dette au nom du pot.', see: 'coin', n: 8 } }
]);
H('set:bunker', [
  { id: 'h3dg1', k: 'bed', auto: 1, f: { t: '*Le numéro de l’autre bunker. C’est celui-ci.', see: 'note' } }
]);
H('set:server', [
  { id: 'hw1pp', k: 'bin', auto: 1, f: { t: '*L’interrupteur. Il y a écrit MARCHE des deux côtés.', wr: 'MARCHE  MARCHE', ob: 2 } }
]);
H('set:seship', [
  { id: 'h7w09', k: 'bin', auto: 1, f: { t: '*Le journal de bord. « Jour 1. RAS. Jour 2. RAS. Jour 3. Mais qui écrit ça ? »', see: 'note' } }
]);
H('set:loch', [
  { id: 'haq5x', k: 'pot', auto: 1, f: { t: '*Une écharpe pour un très long cou, à moitié tricotée.', see: 'rug', c: 0x4a7a5a } }
]);
H('set:mkstones', [
  { id: 'hh8ap', k: 'pot', auto: 1, f: { t: '*Une petite pierre. Déjà comptée. C’est la numéro 207.', see: 'note' } }
]);
H('set:forty', [
  { id: 'hb9gt', k: 'bin', auto: 1, f: { t: ['*Toutes les ombres qu’il a fallu retirer aux gens.', '*Les ombres. Elles sont toutes debout. Elles regardaient le couvercle.'], see: 'empty', bad: 1 } }
]);
H('set:metro', [
  { id: 'hhyww', k: 'mat', auto: 1, t: 'ATTENTION À LA MARCHE', f: { t: '*L’autre quai.', see: 'hole' } }
]);
// ---- your place. You did say you'd have it up one day
H('home', [
  { id: 'h0', k: 'rug', own: 1, at: [-.6, 0, .4, 0], w: 4.6, d: 3, c: 0xb8464a, c2: 0xb8464a, st: 1, layers: 7, shuts: 1, from: [.95, .45], f: { go: ['in_hdflat', 'in'] }, say: [
    ['*Un autre tapis.', '*Un autre tapis. Celui-là aussi, tu te souviens de l’avoir acheté.'], '*Et encore un. Celui-là, c’était celui de ta grand-mère, non ?', '*Un plus beau. Tu sens qu’il te juge un peu.', ['*Celui-ci porte des traces d’aspirateur. Tu n’as pas d’aspirateur.', '*Celui-ci est encore tiède.'], '*BIENVENUE, dit celui-là. Dans le bon sens pour quelqu’un d’en dessous.', ['*Un mot y est épinglé. « Tu y es presque. Ou arrête-toi là. C’est toi qui vois. »', '*Un mot y est épinglé, de ta main. « Tu arrives toujours jusqu’ici. »'], '*Du plancher. Tu commençais à te demander.|*Il y a un anneau dedans.'] },
  { id: 'h1', k: 'board', at: [2.95, 0, 2.35 + RH.flatD, Q], from: [.1, .3], f: { see: 'coin', n: 12, t: ['*C’est là que tu mets tes économies. Douze boutons, et une reconnaissance de dette signée de toi.', '*C’est là que tu mets tes économies. Quelqu’un d’autre en met aussi.', '*C’est là que tu mettais tes économies. Il y a un badge de visite avec. Il est là depuis vingt-sept ans.'] } },
  { id: 'h2', k: 'bin', at: [-1.3, 0, -2.5, 0], from: [0, .7], f: { see: 'notes', t: ['*Les brouillons de tout ce que tu as écrit sur 5chan. C’était mieux.', '*Une liste, de ta main : LAIT. FICELLE. TE RÉVEILLER. Quelqu’un l’a barrée en partant du bas.'] } }
]);
})();
