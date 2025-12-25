import Navbar from '../components/layout/Navbar';
import Hero from '../components/home/Hero';
import Vision from '../components/home/Vision';
import Footer from '../components/layout/Footer';
import './Home.css';

function Home() {
    return (
        <div className="home-page">
            <Navbar />
            <Hero />
            <Vision />
            <Footer />
        </div>
    );
}

export default Home;
