import { useState, useEffect } from 'react';
import './Hero.css';

const disasterImages = [
    {
        url: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=1200',
        title: 'Emergency Response',
        description: 'Quick action saves lives during disasters'
    },
    {
        url: 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=1200',
        title: 'Community Support',
        description: 'Together we rebuild and recover'
    },
    {
        url: 'https://images.unsplash.com/photo-1610296669228-602fa827fc1f?w=1200',
        title: 'Coordinated Relief',
        description: 'Efficient resource management in crisis'
    },
    {
        url: 'https://images.unsplash.com/photo-1504467947125-48d0faab49ec?w=1200',
        title: 'Volunteer Heroes',
        description: 'Brave individuals making a difference'
    }
];

function Hero() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isTyping, setIsTyping] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % disasterImages.length);
        }, 5000); // Change slide every 5 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <section className="hero">
            {/* Background Slider */}
            <div className="hero-slider">
                {disasterImages.map((image, index) => (
                    <div
                        key={index}
                        className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                        style={{ backgroundImage: `url(${image.url})` }}
                    >
                        <div className="hero-overlay"></div>
                    </div>
                ))}
            </div>

            {/* Content */}
            <div className="hero-content">
                <div className="container">
                    <div className="hero-text fade-in">
                        <h1 className={isTyping ? 'typing' : ''}>
                            Disaster Management
                            <span className="gradient-text"> Made Simple</span>
                        </h1>
                        <p className="hero-subtitle">
                            Coordinate rescue operations, manage resources, and connect communities
                            during emergencies. Real-time response when every second counts.
                        </p>

                        <div className="hero-stats">
                            <div className="stat-item">
                                <div className="stat-number">24/7</div>
                                <div className="stat-label">Emergency Support</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">5000+</div>
                                <div className="stat-label">Lives Saved</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">100+</div>
                                <div className="stat-label">Active Volunteers</div>
                            </div>
                        </div>

                        <div className="hero-actions">
                            <button className="btn btn-primary btn-lg">
                                Get Started
                            </button>
                            <button className="btn btn-outline-white btn-lg">
                                Learn More
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Slide Indicators */}
            <div className="slide-indicators">
                {disasterImages.map((_, index) => (
                    <button
                        key={index}
                        className={`indicator ${index === currentSlide ? 'active' : ''}`}
                        onClick={() => setCurrentSlide(index)}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>

            {/* Scroll Down Indicator */}
            <div className="scroll-indicator">
                <div className="mouse">
                    <div className="wheel"></div>
                </div>
                <p>Scroll Down</p>
            </div>
        </section>
    );
}

export default Hero;
