export type PublicPhoto = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  credit?: string;
};

export const expeditionPhotos: readonly PublicPhoto[] = [
  { src: '/img/galleryimgs/gallery1.jpg', alt: 'Participants discussing ideas together in a lecture room', caption: 'Ideas start with a conversation.', width: 4224, height: 3168 },
  { src: '/img/innovation/i1.jpg', alt: 'A participant working on a digital watch model on a laptop', caption: 'Curiosity, made tangible.', width: 1075, height: 717, credit: 'Junoon, the photography club of NSUT' },
  { src: '/img/networking/n1.jpg', alt: 'Students collaborating around laptops in a lecture room', caption: 'Find the people who get it.', width: 1075, height: 717, credit: 'Junoon, the photography club of NSUT' },
];
