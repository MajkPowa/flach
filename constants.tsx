import { Service, PageId, Reference } from './types';

export const NAV_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Domů' },
  { id: 'bathrooms', label: 'Koupelny' },
  { id: 'houses', label: 'Rodinné domy' },
  { id: 'installations', label: 'Instalace' },
  { id: 'portfolio', label: 'Reference' },
  { id: 'about', label: 'O nás' },
  { id: 'blog', label: 'Poradna' },
  { id: 'contact', label: 'Kontakt' },
];

export const SERVICES: Service[] = [
  {
    id: 'bathrooms',
    title: 'Koupelny na klíč',
    description: 'Návrh, 3D vizualizace, zaměření a kompletní realizace moderních koupelen.',
    icon: 'bath',
  },
  {
    id: 'houses',
    title: 'Rodinné domy',
    description: 'Výstavba a prodej rodinných domů včetně zajištění pozemku a projektu.',
    icon: 'home',
  },
  {
    id: 'installations',
    title: 'Instalace a servis',
    description: 'Montáže a údržba vody, kanalizace, plynu a topení ve všech typech objektů.',
    icon: 'wrench',
  },
];

export const REFERENCES: Reference[] = [
  {
    id: 16,
    year: '2016',
    title: 'Koupelny - galerie 2016',
    description: 'Bílé hranaté umyvadlo vedle rohové vany, se stříbrnými a tmavými pásy v obkladu.',
    imageUrl: 'https://www.flach.cz/_media/references/gre8wspxt1.jpg',
    link: 'https://www.flach.cz/reference/detail/16-vice',
    restoredPhoto: { basename: 'koupelna-2016', format: 'portrait' },
  },
  {
    id: 6,
    year: '2015',
    title: 'Koupelny - galerie 2015 A',
    description: 'Podkrovní koupelna s vanou pod střešním oknem, oblým sprchovým koutem a chromovým radiátorem.',
    imageUrl: 'https://www.flach.cz/_media/references/s3z5ifjrdn.jpg',
    link: 'https://www.flach.cz/reference/detail/6-vice',
    restoredPhoto: { basename: 'koupelna-2015', format: 'panorama' },
  },
  {
    id: 7,
    year: '2015',
    title: 'Koupelny - galerie 2015 B',
    description: 'Další fotogalerie realizovaných koupelen (2015).',
    imageUrl: 'https://www.flach.cz/_media/thumbnails/references/u0li9wii8u_420x130_8.jpg',
    link: 'https://www.flach.cz/reference/detail/7-vice',
  },
  {
    id: 13,
    year: '2015',
    title: 'Koupelny - galerie 2015 C',
    description: 'Ukázky koupelen z roku 2015 tak, jak jsou na flach.cz.',
    imageUrl: 'https://www.flach.cz/_media/thumbnails/references/wx25hmmo3v_420x130_8.jpg',
    link: 'https://www.flach.cz/reference/detail/13-vice',
  },
  {
    id: 14,
    year: '2014',
    title: 'Koupelny - galerie 2014 A',
    description: 'Bílé umyvadlo na tmavé skříňce pod velkým zrcadlem a pásem čtvercové mozaiky.',
    imageUrl: 'https://www.flach.cz/_media/references/wdu2naday8.jpg',
    link: 'https://www.flach.cz/reference/detail/14-vice',
    restoredPhoto: { basename: 'koupelna-2014', format: 'portrait' },
  },
  {
    id: 15,
    year: '2014',
    title: 'Koupelny - galerie 2014 B',
    description: 'Druhá série referencí z roku 2014 z webu flach.cz.',
    imageUrl: 'https://www.flach.cz/_media/thumbnails/references/fkseaiodl4_420x130_8.jpg',
    link: 'https://www.flach.cz/reference/detail/15-vice',
  },
];
