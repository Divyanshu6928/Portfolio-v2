
import About from "./components/About/About";
import Hero from "./components/Hero/Hero";
import Navbar from "./components/navbar/Navbar";
import GlobalBackground from "./components/shared/GlobalBackground/GlobalBackground";
import SakuraRain from "./components/shared/SakuraRain/SakuraRain";
import Skills from "./components/Skills/Skills";
import "./global/styles/global.scss";

function App() {

  return (
    <>
      <Navbar/>,
      <SakuraRain/>
      <GlobalBackground/>
      <Hero />
      <About />
      <Skills/>
    </>
  );
}

export default App;