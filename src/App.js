import { useEffect, useState } from 'react';
import * as config from './config';
import React from 'react';
import './App.scss';
import Loader from './components/egt_loader/Loader.js';
import EGTTable from './components/egt_table/EGTTable.js';

function App() {

  const navbar = [
    {database: 'MasterOnlyDB', table: 'GlobalDevicesLast'},
    {database: 'cashcube', table: 'digital_details'},
    {database: 'lmi', table: 'MachineEvents'},
    {database: 'Mystery', table: 'HitHistory'},
    {database: 'Mystery', table: 'ValueHistory'},
  ]
  const [ tHeader, setTHeader ] = useState([]);
  const [ tData, setTData ] = useState([]);
  const [ option, setOption ] = useState(navbar[0])
  const urlGetData = config.urlGetData;
  const [ loading, setLoading ] = useState();



  const FetchPostData = (URL, databaseName, tableName) => {
    const options = {
      method: 'POST',
      body: new URLSearchParams({ 
        databaseName: databaseName,
        tableName: tableName, 
      }),
    }

    const fetchData = async () => {
      setLoading(true);
      try{
        const response = await fetch(URL, options);
        const data = await response.json();
        setTData(data)
        let keys = Object.keys(data[0]);
        let headers = [];
        keys.forEach(key=> (headers.push({
          caption: key,
          description: 'O descriere simpla a coloanei',
          sortable: true,
          filtrable: true
        })))
        setTHeader(headers)
      }
      catch(error){
        console.log('Eroare la fetch: ' + error)
      }
      finally{
        setLoading(false);
      }
    }
    fetchData();
  }


  useEffect(() => {
    FetchPostData(urlGetData, option.database, option.table)
  }, [option])



  return (
    <div className="App">
      <div className={'btns'}>
        <button onClick={()=>setOption(navbar[0])}>Global Devices Last</button>
        <button onClick={()=>setOption(navbar[1])}>Digital Details</button>
        <button onClick={()=>setOption(navbar[2])}>Machine Events</button>
        <button onClick={()=>setOption(navbar[3])}>Hit History</button>
        <button onClick={()=>setOption(navbar[4])}>Value History</button>
      </div>


      {
        loading 
        ? <Loader effect={4} caption={'Loading ... '} />
        : <EGTTable
            tableName="tabel"
            tableHeader={tHeader}
            tableData = {tData}
            tableWidgets = {['gfilter', 'add', 'edit', 'delete', 'export']}
            tableMultiSelect = {true}
            tableLocalFilters = {true}
            tableNumb = {true}
          />
      }
    </div>
  );
}

export default App;