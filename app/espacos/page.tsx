import type {Metadata} from 'next';
import SpacesCatalog from '../../components/SpacesCatalog';
export const metadata:Metadata={title:'Espaços de mídia OOH e DOOH',description:'Explore referências de espaços publicitários por localização e formato.',alternates:{canonical:'/espacos/'}};
export default function Page(){return <main className="section container"><span className="eyebrow">INVENTÁRIO NACIONAL</span><h1>Espaços de mídia</h1><p>Catálogo conectado ao banco de dados MídiaMap. Locais de referência, inventário identificado e espaços autorizados aparecem com seus respectivos status.</p><SpacesCatalog/></main>}
