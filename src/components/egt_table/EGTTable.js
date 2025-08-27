import { useEffect, useState } from "react";
import './EGTTable.scss';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // Import corect
import EGTModal from '../egt_modal/EGTModal';
import EGTForms from '../egt_forms/EGTForms';
import { Button, Icon, Image, Input, Popup } from "semantic-ui-react";



function EGTTable(props){

  const tableName = props.tableName;
  const tableData = props.tableData?.map((rows, index) => ({...rows, Entries: index + 1,}));
  const tableFooter = props.tableFooter;
  const tableWidgets = props.tableWidgets;
  const tableCustomWidgets = props.tableCustomWidgets;
  const tableMultiSelect = props.tableMultiSelect;
  const tableNumb = props.tableNumb;
  const tableLocalFilters = props.tableLocalFilters;
  const firstHeaderCol = [{
    caption: 'Entries', 
    sortable: (tableNumb && !tableMultiSelect), 
    filtrable: (tableNumb && !tableMultiSelect) && tableLocalFilters
  }];
  const tableHeader = tableMultiSelect || tableNumb ? firstHeaderCol.concat(props.tableHeader || []) : props.tableHeader;

  const [ data, setData ] = useState(props.tableData)
  const [ modalIsOpen, setModalIsOpen ] = useState(false)
  const [ selectedRows, setSelectedRows ] = useState([])
  const [ sortState, setSortState ] = useState({})
  const [ currentSortableHeader, setCurrentSortableHeader ] = useState(tableHeader?.find(header => header.sortable))
  const [ globalFilterClose, setGlobalFilterClose ] = useState(true)
  const [ currentWidget, setCurrentWidget] = useState({})
  const [ dropdownValue, setDropdownValue ] = useState({})
  const [ footerValue, setFooterValue] = useState();

  const headersType = [/*'file'*/, 'text', 'tel', 'text'];

  
  const standardWidgets = [
    { id: 'gfilter', enabled: true, icon: 'search', name: 'Global Filter', action: () => setGlobalFilterClose(prev => !prev)},
    { id: 'add', enabled: true, icon: 'add', name: 'Add', action: () => setModalIsOpen(true)},
    { id: 'edit', enabled: selectedRows.length > 0, icon: 'edit', name: 'Edit', action: () => setModalIsOpen(true)},
    { id: 'delete', enabled: selectedRows.length > 0, icon: 'trash', name: 'Delete', action: () => setModalIsOpen(true)},
    { id: 'export', enabled: true, icon: 'file excel', name: 'Export', action: () => setModalIsOpen(true)},
    { id: 'options', enabled: true, icon: 'options', name: 'Options', action: () => setModalIsOpen(true)},
  ]

  const GenerateModal = (type, widgetId) => {
    // -------------------- Modal Header -----------------------------------------------------------------
    if (type === 'header')
      switch (widgetId){
        case standardWidgets[1].id: return standardWidgets[1].name; 
        case standardWidgets[2].id: return standardWidgets[2].name;
        case standardWidgets[3].id: return standardWidgets[3].name;
        case standardWidgets[4].id: return standardWidgets[4].name;
        case standardWidgets[5].id: return standardWidgets[5].name;
      }
    // ---------------- Modal Body -----------------------------------------------------------------------
    else if (type === 'body') 
      switch (widgetId){
        case standardWidgets[1].id: return( // Add -------------------------------------------------- Add
          <EGTForms objects={
            tableHeader.map((header, index) => (index > 0 && {
              selector: 'input', type:headersType[index-1], placeholder: header.caption, 
            }))
          }></EGTForms>
        )
        case standardWidgets[2].id: return( // Edit ------------------------------------------------- Edit
          selectedRows.map((row, indexRow) => (
              <div id={`page${indexRow+1}`} key={indexRow} className='page-wrap'>{
                <EGTForms objects={
                  tableHeader.map((header, indexInput) => (indexInput > 0 && {
                    selector: 'input', type:headersType[indexInput-1], value: data.filter(data => data.Entries == row)[0][header.caption]
                  }))
                }></EGTForms>
              }</div>
          )
        ))
        case standardWidgets[3].id: return `Are you sure you want to delete ${selectedRows.length} entries ?`;  // Delete ---------- Delete
        case standardWidgets[4].id: return ( // Export
        <EGTForms 
          objects={[{
            selector:'dropdown', 
            options:[
              {key:'xlsx', value:'xlsx', text:'XLSX'},
              {key:'csv', value:'csv', text:'CSV'},
              {key:'pdf', value:'pdf', text:'PDF'},
              // {key:'json', value:'json', text:'JSON'},
            ], 
            placeholder: 'Choose file type',
            fluid:true,
          }]}
          onChange={(value) => setDropdownValue(value)}
          ></EGTForms>)
        case standardWidgets[5].id: return <div><h3>Options</h3></div> // Options ------------------- Options
      }
    // --------------- Modal Footer ---------------------------------------------------------------------
    else{ 
      switch (widgetId){
        case standardWidgets[1].id: return <div><Button onClick={() => AddData()}>Ok</Button></div>
        case standardWidgets[2].id: return <div><Button onClick={() => setModalIsOpen(false)}>Ok</Button></div>
        case standardWidgets[3].id: return (
          <div>
            <Button onClick={() => setModalIsOpen(false)}>No</Button>
            <Button onClick={() => DeleteData(selectedRows)}>Yes</Button>
          </div>
        )
        case standardWidgets[4].id: return <div><Button onClick={() => ExportTable(tableName, dropdownValue)}>Export</Button></div>
        case standardWidgets[5].id: return <div><Button onClick={() => setModalIsOpen(false)}>Save</Button></div>
      }
    }
  }

  const GenerateTableWidget = ({widget}) => {
    return(
      <div className="widget" onClick={() => {widget.action(); setCurrentWidget(widget.id)}}>
        <Popup
          trigger={
            <Icon
              id={widget.id}
              size="big"
              circular
              name={widget.icon}
              className={`widget-${widget.enabled ? "enabled" : "disabled"}`}
            />
          }
          content={widget.name}
          position={'left center'}
          offset={[0, 10]}
        />
      </div>
    )
  };

  const GenerateHeaderCell = (header, rowType, key) => {
    const isHeaderRow = rowType === 'headerRow';
    const isFirstColumn = key === 0;
    const isCurrentSortable = header.caption === currentSortableHeader?.caption;
  
    if (isFirstColumn) {
      if (isHeaderRow) {
        return tableMultiSelect
          ? `${header.caption} ${selectedRows.length} / ${data?.length}`
          : tableNumb
            ? (<div className={`${header.sortable && 'th-sortable'} header-container`}>
                <Icon className="i-sort" name={isCurrentSortable ? (sortState[header.caption] !== 'desc' ? 'arrow up' : 'arrow down') : ''} />
                {header.caption} {data.length}
                <Icon name={''} className={'i-info'}/>
              </div>)
            : (<div className={`${header.sortable && 'th-sortable'} header-container`}>
                <Icon className="i-sort" name={isCurrentSortable ? (sortState[header.caption] !== 'desc' ? 'arrow up' : 'arrow down') : ''} />
                {header.caption}
                {header.description && (
                  <Popup
                    trigger={<Icon name="info circle" className="i-info" />}
                    content={header.description}
                    position="top center"
                    offset={[0, 10]}
                  />
                )}
              </div>
            );
      } else if (tableMultiSelect) {
        return (
          <Popup
            trigger={<input type="checkbox" id="check-all-rows" />}
            content={data?.length == selectedRows.length ? 'Uncheck all' : 'Check all'}
          />
        );
      }
      else if (tableNumb){
        return(
          <Input icon placeholder={`Search by ${header.caption}`}>
            <input onChange={() => Filter()} />
            <Icon name="search" />
          </Input>
        )
      }
    } else if (isHeaderRow) {
        return (
          <div className={`${header.sortable && 'th-sortable'} header-container`}>
            <Icon className="i-sort" name={isCurrentSortable ? (sortState[header.caption] !== 'desc' ? 'arrow up' : 'arrow down') : ''} />
            {header.caption}
            {header.description 
            ? (<Popup
                trigger={<Icon name="info circle" className="i-info" />}
                content={header.description}
                position="top center"
                offset={[0, 10]}
              />)
            : <Icon name={''} className={'i-info'}/>
          }
          </div>
        );
    } else if (tableLocalFilters && header.filtrable) {
        return (
          <Input icon placeholder={`Search by ${header.caption}`}>
            <input onChange={() => Filter()} />
            <Icon name="search" />
          </Input>
        );
    }
  
    return null;
  };

  const GenerateBodyCell = (row, col, tdKey, index) => {

    const RenderImage = (row, col) => {
      if (col.image) {
        return (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Image src={row[col.caption]} />
          </div>
        );
      }
      return row[col.caption];
    };
    
    const RenderCheckbox = (index) => (
      <input
        type="checkbox"
        id={`checkbox-${index}`}
        checked={selectedRows.includes(index) ? true : false}
        readOnly
      />
    );

    if (tdKey === 0) {
      if (tableMultiSelect) 
        return RenderCheckbox(index);
      
      if (tableNumb) 
        return row[col.caption];
      
      return RenderImage(row, col);
    }
    
    return RenderImage(row, col);
  };
  
  const Filter = () => {
    var filtredData = tableData;

    // Global filter
    const globalFilterVal = document.getElementById('gfilter-input').value;

    filtredData = filtredData.filter(row => 
      tableHeader.some((header, index) =>
        (!tableMultiSelect && !tableNumb) || tableMultiSelect
          ? index != 0 && row[header.caption].toString().toLowerCase().startsWith(globalFilterVal.toLowerCase())    
          : tableNumb && row[header.caption].toString().toLowerCase().startsWith(globalFilterVal.toLowerCase())
      )
    )

    setData(filtredData)

    // Local filter
    const filtersValue = document.querySelectorAll('thead input[type="text"]')
    const filtrableHeader = tableHeader.filter(header => {
      return header.filtrable
    })
    var emptyFilters = true;

    filtersValue.forEach((filter, index) => {
      if (filter.value != ''){
        emptyFilters = false;
        filtredData = filtredData.filter(row => {
          // filtrare dupa un cuvant
          // return row[tableHeader[indexHeader + 1]].toString().toLowerCase().startsWith(filter.value.toLowerCase())
          // filtrare dupa mai multe cuvinte ce contin delimitator:
          return filter.value.toLowerCase().split(',').some((word) => row[filtrableHeader[index].caption].toString().toLowerCase().startsWith(word))
        })
        setData(filtredData)
      }
    })

    // Empty filters
    if (emptyFilters && globalFilterVal === '')
      setData(tableData)
  }

  const SortBy = (header) => {
    if (header?.sortable){
      const currentOrderIcon = sortState[header.caption] || 'desc';
      const newOrderIcon = currentOrderIcon === 'asc' ? 'desc' : 'asc';

      const sortedData = data && data.length && [...data]?.sort((a, b) => {
        if (a[header.caption] < b[header.caption]) return newOrderIcon === 'asc' ? -1 : 1;
        if (a[header.caption] > b[header.caption]) return newOrderIcon === 'asc' ? 1 : -1;
        return 0;
      });

      setData(sortedData)
      setSortState({ ... sortState, [header.caption]: newOrderIcon});
      setCurrentSortableHeader(header)
    }
  }

  const SelectRow = (rowId) => {
    setSelectedRows((prevRows) => 
      prevRows.includes(rowId)
      ? prevRows.filter(row => row !== rowId)
      : tableMultiSelect ? [...prevRows, rowId] : [rowId]
    )    
  }

  const SelectAllRows = () => {
    
    if (selectedRows.length !== data.length){
      data.forEach(row => {
        setSelectedRows((prevRows) => 
          prevRows.includes(row.Entries)
          ? prevRows
          : [... prevRows, row.Entries]
        )
      });
    }
    else if (selectedRows.length === data.length){
      data.forEach(row => {
        SelectRow(row.Entries)
      })
    }
  }

  const AddData = () => {
    const egtForms = document.querySelectorAll('.egt-forms input');
    const formsValue = [data.length + 1]

    egtForms.forEach(form => {
      formsValue.push(form.value)
    })

    const newItem = Object.fromEntries(tableHeader.map((header, index) => [header.caption, formsValue[index]]));
    setData([...data, newItem]);
    setModalIsOpen(false)
  }

  const DeleteData = (selectedRows) => {
    setModalIsOpen(false)
    data.map(() => {
      setData(data.filter((data) => {return !selectedRows.includes(data.Entries)}))
    })
    setSelectedRows([])
  }

  const ExportTable = (title, type) => {
  
    // ------------------------------------- EXCEL ---------------------------------------
    const DownloadExcel = (title) => {
      const worksheet = XLSX.utils.json_to_sheet(data);                            // conversia datelor din obiect json in excel
      const workbook = XLSX.utils.book_new();                                      // crearea unui fisier excel
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");                 // scriem datele in fisier

      const excelBuffer = XLSX.write(workbook, {bookType: "xlsx", type: "array"}); // facem conversia intr-un fisier care poate fi salvat/descarcat
      // blob - formatul pe care browserul îl poate descărca.
      const dataBlob = new Blob([excelBuffer], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}); 
      saveAs(dataBlob, title.replaceAll(" ","_").toLowerCase() + ".xlsx");         // salvam fisierul
    }

    // ------------------------------------ CSV -----------------------------------------
    const DownloadCSV = (title) => {
      const headers = Object.keys(data[0]).join(",") + "\n";                       // construim headerele
      const rows = data.map(row => Object.values(row).join(",")).join("\n");       // luam toate valorile din obiecte 
      const csvContent = "data:text/csv;charset=utf-8," + headers + rows;          // construim continutul csv

      const encodeUri = encodeURI(csvContent);                                     // textul csv este convertit intr-un format valid
      const link = document.createElement("a");
      link.setAttribute("href", encodeUri);
      link.setAttribute("download", title.replaceAll(" ","_").toLowerCase() + ".csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link)
    }

    // ------------------------------------ PDF ----------------------------------------
    const DownloadPDF = (title) => {
      const doc = new jsPDF();                                   // construim un obiect pdf gol
      const pageWidth = doc.internal.pageSize.getWidth();        // obținem lățimea paginii
      const textWidth = doc.getTextWidth(title);                 // obținem lățimea textului
      const centerX = (pageWidth - textWidth) / 2;               // calculam poziția centrată
      doc.text(title, centerX, 10);                              // text centrat pe axa X la Y = 10

      const tableColumn = Object.keys(data[0]);                  // crearea headerelor si a datelor pentru tabel
      const tableRows = data.map(row => Object.values(row));

      autoTable(doc, { head: [tableColumn], body: tableRows});
      doc.save(title.replaceAll(" ","_").toLowerCase() + ".pdf") // se descarca fisierul
    }

    // ----------------------------------- JSON ---------------------------------------
    const DownloadJSON = (title) => {
      const jsonData = JSON.stringify(data, null, 2);                   // conversia in format json
      const blob = new Blob([jsonData], {type: "application/json"});    // crearea un blob - formatul pe care browserul il poate descarca
      const url = URL.createObjectURL(blob);                            // cream un url temporar cu referire la blob
      const link = document.createElement("a");                         // construim un link
      link.setAttribute("href", url);
      link.setAttribute("download", title.replaceAll(" ","_").toLowerCase() + ".json");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link)
      URL.revokeObjectURL(url);                                         // eliberam url-ul temporar 
    }
    
    switch (type){
      case 'xlsx': DownloadExcel(title); break;
      case 'csv': DownloadCSV(title); break;
      case 'pdf': DownloadPDF(title); break;
      case 'json': DownloadJSON(title); break;
    }

    setModalIsOpen(false)
  }

  useEffect(()=>{
    SortBy(currentSortableHeader)
  },[])

  useEffect(() => {
    if (tableMultiSelect){
      if ((selectedRows.length > 0) && (selectedRows.length < data.length))
        document.getElementById('check-all-rows').indeterminate = true;
      else if (selectedRows.length === data.length){
        document.getElementById('check-all-rows').indeterminate = false;
        document.getElementById('check-all-rows').checked = true
      }
      else if (selectedRows.length === 0){
        document.getElementById('check-all-rows').indeterminate = false;
        document.getElementById('check-all-rows').checked = false;
      }
    }
  }, [selectedRows])


  useEffect(() => {
      setData(tableData)
  }, [props.tableData])


  return(
    <div className="egt-table">
      { // Implementing EGTModal component ============================================================= Implementing EGTModal component
        modalIsOpen &&
        <EGTModal 
          setModalIsOpen={setModalIsOpen}
          maxPages={currentWidget === 'edit' ? selectedRows.length : 1}
          frost={true}
          header={GenerateModal('header', currentWidget)}
          body={GenerateModal('body', currentWidget)}
          bottom={GenerateModal('footer', currentWidget)}
        />
      }
      
      <div className={`widgets-container${!tableWidgets && !tableCustomWidgets ? '-none': ''}`}>
      { // Implementing standard & custom widgets ===================================================== Implementing standard & custom widgets
        standardWidgets
        .filter(standardWidget => tableWidgets?.includes(standardWidget.id))
        .concat(tableCustomWidgets || [])
        .map(widget => <GenerateTableWidget key={widget.id} widget={widget}/>)
      }
      </div>

      <div className="table-wrapper">
        { // Global Filter Input ====================================================================== Global Filter Input
          tableWidgets?.includes(standardWidgets[0].id) &&
          <div className={`gfilter-input-container${globalFilterClose ? '-close' : ''}`}>
            <Input icon id='gfilter-input'>
              <input type="text" placeholder="Global Filter" onChange={()=>Filter()}></input>
              <Icon name='search'></Icon>
            </Input>
          </div> 
        }

        {/* EGTTable ================================================================================== EGTTable */}
        <div className="table-container">
        <table id={tableName.replaceAll(" ","-")}>
          <thead>
          { // Table Header --------------------------------------------------------------- Table Header
            ['headerRow', ...(tableLocalFilters || tableMultiSelect ? ['filterRow'] : [])]
            .map(rowType => (
              <tr key={rowType}>{
                tableHeader?.map((header, key) => (
                  <th key={key} onClick={rowType === 'headerRow' ? () => SortBy(header) : key == 0 ? SelectAllRows : undefined}>
                    {GenerateHeaderCell(header, rowType, key)}
                  </th>
                ))
              }</tr>
            ))
          }</thead>
          <tbody>
          { // Table Body ----------------------------------------------------------------- Table Body 
            data ?
            data?.map((row, trKey) => (
              <tr 
                key={trKey} 
                id={`table-row-${trKey}`} 
                onClick={() => SelectRow(row.Entries)}
                className={selectedRows.includes(row.Entries) ? 'selected-row' : ''}
              >
                {tableHeader?.map((col, tdKey) => (
                  <td key={tdKey}>
                    {GenerateBodyCell(row, col, tdKey, row.Entries)}
                  </td>
                ))}
              </tr>
            ))
            : null
          }</tbody>
          <tfoot>
          { // Table Footer -------------------------------------------------------------- Table Footer
            tableFooter?.map((footer, key) => 
              <tr key={key}>{
                tableHeader.map((header, key) => 
                  header.footer 
                  ? <th key={key}>{footer.action(header.caption)}</th>
                  : <th key={key}>{key == 0 && footer.caption}</th>
                )
              }</tr>
            )
          }</tfoot>
        </table>
      </div>
      </div>
</div>
  )
}

export default EGTTable;

