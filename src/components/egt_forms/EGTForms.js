import './EGTForms.scss';
import { Input, Dropdown, List, ListItem, ListIcon, ListDescription, ListContent, ListHeader, Checkbox, Image } from 'semantic-ui-react';

function EGTForms({objects, onChange}) {

  const SelectItem = (itemId) => {
    if (document.getElementById(itemId).checked)
      document.getElementById(itemId).checked = false;
    else
      document.getElementById(itemId).checked = true;
  }


  return (
    <div className='egt-forms'>{ 
      objects.map((obj, key) => {
        return obj.selector === 'input'
        // input ------------------------------------------
        ?<div key={key}>
          <h3>{obj.caption || null}</h3>
          <Input 
            className={obj.className || null}
            icon={obj.icon || null}
            iconPosition={obj.iconPosition || null}
            id={obj.id || null}
            label={obj.label || null}
            labelPosition={obj.labelPosition || null}
            max={obj.max || null}
            maxLength={obj.maxLength || null}
            min={obj.min || null}
            minLength={obj.minLength || null}
            multiple={obj.multiple || null}
            pattern={obj.pattern || null}
            placeholder={obj.placeholder || null}   
            readOnly={obj.readOnly || false}
            required={obj.required || null}
            type={obj.type} 
            defaultValue={obj.type != 'file' ? obj.value || '' : ''}
          />
        </div>
        // radio -----------------------------------------
        : obj.selector === 'dropdown' 
        ?<div key={key} style={{width: '100%'}}>
          <Dropdown 
            className={obj.className || null}
            clearable={obj.clearable || false}
            compact={obj.compact || false}
            defaultValue={obj.defaultValue ? obj.options[obj.defaultValue].value : null}
            fluid={obj.fluid || false}
            id={obj.id || null}
            multiple={obj.multiple || false}
            options={obj.options}
            placeholder={obj.placeholder || false}
            scrolling={obj.scrolling || false}
            search={obj.search || false}
            selection={obj.selection || false}
            onChange={(e,data) => onChange(data.value)}
          />
        </div>
        : obj.selector === 'list' 
        ?<div key={key} className='list-container'>
          <List
            animated={obj.animated || false}
            celled={obj.celled || false}
            className={obj.className || null}
            divided={obj.divided || false}
            horizontal={obj.horizontal || false}
            id={obj.id || null}
            ordered={obj.ordered || false}
            selection={obj.selection || false}
          >{
            obj.options.map((option, key) => {
              return(
                <ListItem key={key} onClick={()=>SelectItem('check' + key)}>
                  { // checkbox
                    obj.checkbox != null
                    ? <ListContent floated='left' verticalAlign='middle' className='custom-checkbox'>
                      <Checkbox id={`check${key}`}/>
                    </ListContent>
                    : null
                  }
                  { // buttons
                    obj.buttons != null
                    ? <ListContent floated='right' verticalAlign='middle'>{obj.buttons}</ListContent>
                    : null
                  }
                   {/* icons */}
                   {option.icon
                    ? <ListIcon name={option.icon || null} size='large' verticalAlign='middle'></ListIcon>
                    : null
                   }
                  {/* image */}
                  {option.imageSrc
                    ?<Image avatar={option.avatar} src={option.imageSrc} />
                    : null
                  }
                  <ListContent verticalAlign='middle'>
                    {/* text */}
                    {option.text || null}
                    {/* header */}
                    {option.header
                      ?<ListHeader>{option.header}</ListHeader>
                      : null
                    // description
                    }{option.description
                      ? <ListDescription>{option.description}</ListDescription>
                      : null
                    }
                  </ListContent>
                </ListItem>
              )
            })
          }</List>
        </div>
        : null
      })
    }</div>
  );
}

export default EGTForms;
