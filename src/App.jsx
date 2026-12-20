
import About from "./components/About/About";
import Hero from "./components/Hero/Hero";
import "./global/styles/global.scss";
import SakuraRain from "./components/shared/SakuraRain/SakuraRain";

function App() {

  return (
    <>
    <SakuraRain/>
      <Hero />
      <About />
    </>
  );
}

export default App;