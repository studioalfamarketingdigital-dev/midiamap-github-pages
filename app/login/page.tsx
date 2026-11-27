import type {Metadata} from 'next';
import LoginForm from '../../components/LoginForm';
export const metadata:Metadata={title:'Acesso à plataforma',description:'Acesso seguro ao painel MídiaMap.',robots:{index:false,follow:false}};
export default function Page(){return <LoginForm/>}
