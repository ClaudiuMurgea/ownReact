import './style/Loader.css';
import './style/Loader1.css';
import './style/Loader2.css';
import './style/Loader3.css';
import './style/Loader4.css';

function Loading(props){
    
    const caption = props.caption;
    const effect = props.effect;

    return(
        <div className="loader-container">
            <div className={`loader${effect}`}></div> 
            {caption && <p>{caption}</p>}
        </div>
    )
}

export default Loading;