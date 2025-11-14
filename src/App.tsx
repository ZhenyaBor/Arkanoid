import './app.css';
import { useGame } from './hooks/useGame';

function App() {
  const { appRef, score, lose, message } = useGame()

  return (
    <div className='app'>
      {lose && <div className='water' />}
      <div className="score">
        {message || score}
      </div>
      <button className='resetButton' onClick={() => window.location.reload()}>
        Restart
      </button>
      <div ref={appRef} className="grid" />
    </div>
  );
}

export default App;