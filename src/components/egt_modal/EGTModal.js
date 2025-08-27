import { Icon, Popup } from 'semantic-ui-react';
import './EGTModal.scss';
import { useEffect, useState } from 'react';

function EGTModal({header, body, bottom, page, frost, setModalIsOpen}) {
  const [ currentPage, setCurrentPage ] = useState(1);


  useEffect(() => {
    const pages = document.querySelectorAll('.page-wrap');
    if (pages.length > 0 && currentPage < page){
    pages.forEach(page => {
      page.style.display = 'none'
    });
    pages[currentPage-1].style.display='initial';
  }
  },[currentPage])

  return (
    <div className={`${frost ? "frost" : null}`}>
      <div className='egt-modal'>
        {/* Header ------------------------------------------------------ */}
        <div className='modal-header'>
          <h3>{header}</h3>
          <Icon name='close' size='large' onClick={() => setModalIsOpen(false)}/>
        </div>
        {/* Content ----------------------------------------------------- */}
        <div className='modal-body'>
          {body}
        </div>
        {/* Bottom ------------------------------------------------------ */}
        <div className='modal-bottom'>{
          page > 1
          ? <div className='page-container'>
              <Popup
                trigger={
                  <Icon name='arrow alternate circle left' size='large' onClick={() => currentPage > 1 ? setCurrentPage((prevPage) => prevPage - 1) : 1}/>
                }
                content={'Back'}
                position='bottom center'
                inverted
                offset={[0,10]}
              />
              <p>{currentPage}/{page}</p>
              <Popup
                trigger={
                  <Icon name='arrow alternate circle right' size='large' onClick={() => currentPage < page ? setCurrentPage((prevPage) => prevPage + 1) : page}/>
                }
                content={'Next'}
                position='bottom center'
                inverted
                offset={[0,10]}
              />
            </div>
          : null
          }
          <div>{bottom}</div>
        </div>
      </div>
    </div>
  );
}

export default EGTModal;
