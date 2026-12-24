
import About from "./components/About/About";
import Contact from "./components/Contact/Contact";
import Education from "./components/Education/Education";
import Experience from "./components/Experience/Experience";
import Footer from "./components/Footer/Footer";
import Hero from "./components/Hero/Hero";
import MusicPlayer from "./components/MusicPlayer/MusicPlayer";
import Navbar from "./components/navbar/Navbar";
import Project from "./components/Projects/Project";
import GlobalBackground from "./components/shared/GlobalBackground/GlobalBackground";
import SakuraRain from "./components/shared/SakuraRain/SakuraRain";
import SmoothScroll from "./components/shared/SmoothScroll";
import Skills from "./components/Skills/Skills";
import "./global/styles/global.scss";
import { sendChatMessage } from "./services/api";
import { useEffect } from "react";

function App() {

 useEffect(() => {
    sendChatMessage("Tell me about Moodify")
      .then(data => console.log(data))
      .catch(error => console.error(error));
  }, []);

  return (
    <>
      <SmoothScroll lerp={0.05}/>
      <Navbar/>
      <SakuraRain/>
      <MusicPlayer/>
      <GlobalBackground/>
      <Hero />
      <About />
      <Skills/>
      <Experience/>
      <Education/>
      <Project/>
      <Contact/>
      <Footer/>
    </>
  );
}

export default App;