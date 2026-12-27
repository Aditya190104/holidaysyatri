import Image from 'next/image';
import Link from 'next/link';
import {collections,originals,type Album,type Collection} from '@/lib/gallery';
import PhotoGrid from './PhotoGrid';
import css from './Gallery.module.css';

function cover(item:Collection|Album){
  if('albums' in item)return item.slug==='hotels'?item.albums[2].photos[1]:item.albums[2].photos[0];
  return item.photos[item.slug==='luxury'?2:0];
}

function GalleryCard({item,base}:{item:Collection|Album;base:string}){
  const photo=cover(item);
  const folder='albums' in item;
  const count=folder?item.albums.reduce((sum,a)=>sum+a.photos.length,0):item.photos.length;
  return <Link className={css.card} href={base+'/'+item.slug}>
    <div className={css.cover}>
      <Image src={photo.src} alt={photo.alt} fill sizes={folder?'(max-width:700px) 94vw, 560px':'(max-width:700px) 94vw, (max-width:1150px) 46vw, 370px'}/>
      <span className={css.count}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.4"/><path d="m4 18 5-5 3 3 4-5 5 6"/>
        </svg>
        {count} {count===1?'photo':'photos'}
      </span>
    </div>
    <div className={css.copy}>
      <h2>{item.title}</h2><p>{item.description}</p>
      <span className={css.action}>View gallery <span aria-hidden="true">→</span></span>
    </div>
  </Link>;
}

export default function Gallery({collection,album}:{collection?:Collection;album?:Album}){
  const base='/gallery'+(collection?'/'+collection.slug:'');
  const cars=collection?.slug==='cars';
  const credit=album&&originals.find(p=>album.photos.includes(p));
  return <section className={'wrap '+css.page}>
    {collection&&<nav className={css.back} aria-label="Gallery navigation">
      <Link href="/gallery">← Back to Gallery</Link>
      {album&&<Link href={base}>All {collection.title.toLowerCase()}</Link>}
    </nav>}
    <header className={css.heading}>
      <span>{album?collection?.title:'HolidaysYatri by V Cabs'}</span>
      <h1>{album?.title??(collection?collection.title+' Gallery':'Photo Gallery')}</h1>
      <p>{album?album.description:collection?
        cars?'Choose a vehicle category. Photos are representative and the model is confirmed with your quote.':
        'Explore example stays by star category. We’ll confirm the property and room in your quote.':
        'Take a closer look at the cars and stays for your trip.'}</p>
    </header>
    {album?<PhotoGrid photos={album.photos} title={album.title} mixedOrientation={album.slug==='tempo-traveller'}/>:
      <div className={css.cards} data-main={!collection} data-count={collection?.albums.length}>
        {(collection?.albums??collections).map(item=><GalleryCard key={item.slug} item={item} base={base}/>)}
      </div>}
    {album&&<p className={css.note}>Photos are representative. We’ll confirm the {cars?'vehicle model':'hotel and room'} in your quote.</p>}
    {cars&&album&&<Link className={css.action} href={'/fleet/'+album.slug}>Enquire about {album.title} →</Link>}
    {credit&&<p className={css.note}>
      <Link href="/photo-credits">Fleet image credits</Link> · <a href={credit.source}>{credit.author}</a> · {album?.slug==='premium-cars'?
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0 (cropped, resized and converted to WebP)</a>:
        <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0 (resized and converted to WebP)</a>}
    </p>}
  </section>;
}
