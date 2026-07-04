import Hero from '../Hero';
import Category from '../category/Category';
import FeaturedServices from '../FeaturedServices/FeaturedServices';
import FAQ from '../FAQ/FAQ';

const Home = () => {
  return (
    <>
      <Hero />
      <Category />
      <FeaturedServices />
      <FAQ />
    </>
  );
};

export default Home;