import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Header from '../Header/Header';

const SearchCars = () => {
  const [cars, setCars] = useState([]);
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [dealer, setDealer] = useState({ full_name: "" });
  const [message, setMessage] = useState("Loading Cars....");
  const { id } = useParams();

  const base_dealer_url = `/djangoapp/get_inventory/${id}`;
  const fetch_url = `/djangoapp/dealer/${id}`;

  const fetchDealer = async () => {
    const res = await fetch(fetch_url, {
      method: "GET"
    });
    const retobj = await res.json();
    if (retobj.status === 200 && retobj.dealer.length > 0) {
      setDealer({ full_name: retobj.dealer[0].full_name });
    }
  };

  const populateMakesAndModels = (carList) => {
    const tmpmakes = [];
    const tmpmodels = [];
    carList.forEach((car) => {
      tmpmakes.push(car.make);
      tmpmodels.push(car.model);
    });
    setMakes(Array.from(new Set(tmpmakes)));
    setModels(Array.from(new Set(tmpmodels)));
  };

  const fetchCars = async () => {
    const res = await fetch(base_dealer_url, {
      method: "GET"
    });
    const retobj = await res.json();
    if (retobj.status === 200) {
      const allCars = Array.from(retobj.cars);
      setCars(allCars);
      populateMakesAndModels(allCars);
      if (allCars.length === 0) {
        setMessage("No cars found matching criteria");
      }
    }
  };

  const setCarsmatchingCriteria = (matching_cars) => {
    let filtered = Array.from(matching_cars);
    console.log("Number of matching cars " + filtered.length);

    const makeEl = document.getElementById('make');
    const modelEl = document.getElementById('model');
    const yearEl = document.getElementById('year');
    const mileageEl = document.getElementById('mileage');
    const priceEl = document.getElementById('price');

    if (makeEl.selectedIndex !== 0) {
      const currmake = makeEl.value;
      filtered = filtered.filter(car => car.make === currmake);
    }
    if (modelEl.selectedIndex !== 0) {
      const currmodel = modelEl.value;
      filtered = filtered.filter(car => car.model === currmodel);
      if (filtered.length !== 0) {
        makeEl.value = filtered[0].make;
      }
    }
    if (yearEl.selectedIndex !== 0) {
      const curryear = parseInt(yearEl.value, 10);
      filtered = filtered.filter(car => car.year >= curryear);
      if (filtered.length !== 0) {
        makeEl.value = filtered[0].make;
      }
    }
    if (mileageEl.selectedIndex !== 0) {
      const currmileage = parseInt(mileageEl.value, 10);
      if (currmileage === 50000) {
        filtered = filtered.filter(car => car.mileage <= currmileage);
      } else if (currmileage === 100000) {
        filtered = filtered.filter(car => car.mileage <= currmileage && car.mileage > 50000);
      } else if (currmileage === 150000) {
        filtered = filtered.filter(car => car.mileage <= currmileage && car.mileage > 100000);
      } else if (currmileage === 200000) {
        filtered = filtered.filter(car => car.mileage <= currmileage && car.mileage > 150000);
      } else {
        filtered = filtered.filter(car => car.mileage > 200000);
      }
    }
    if (priceEl.selectedIndex !== 0) {
      const currprice = parseInt(priceEl.value, 10);
      if (currprice === 20000) {
        filtered = filtered.filter(car => car.price <= currprice);
      } else if (currprice === 40000) {
        filtered = filtered.filter(car => car.price <= currprice && car.price > 20000);
      } else if (currprice === 60000) {
        filtered = filtered.filter(car => car.price <= currprice && car.price > 40000);
      } else if (currprice === 80000) {
        filtered = filtered.filter(car => car.price <= currprice && car.price > 60000);
      } else {
        filtered = filtered.filter(car => car.price > 80000);
      }
    }

    if (filtered.length === 0) {
      setMessage("No cars found matching criteria");
    }
    setCars(filtered);
  };

  const fetchFiltered = async (url) => {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    const retobj = await res.json();
    if (retobj.status === 200) {
      setCarsmatchingCriteria(retobj.cars);
    }
  };

  const SearchCarsByMake = async () => {
    const make = document.getElementById("make").value;
    const url = make && make !== "all" ? `${base_dealer_url}?make=${encodeURIComponent(make)}` : base_dealer_url;
    await fetchFiltered(url);
  };

  const SearchCarsByModel = async () => {
    const model = document.getElementById("model").value;
    const url = model && model !== "all" ? `${base_dealer_url}?model=${encodeURIComponent(model)}` : base_dealer_url;
    await fetchFiltered(url);
  };

  const SearchCarsByYear = async () => {
    const year = document.getElementById("year").value;
    const url = year !== "all" ? `${base_dealer_url}?year=${encodeURIComponent(year)}` : base_dealer_url;
    await fetchFiltered(url);
  };

  const SearchCarsByMileage = async () => {
    const mileage = document.getElementById("mileage").value;
    const url = mileage !== "all" ? `${base_dealer_url}?mileage=${encodeURIComponent(mileage)}` : base_dealer_url;
    await fetchFiltered(url);
  };

  const SearchCarsByPrice = async () => {
    const price = document.getElementById("price").value;
    const url = price !== "all" ? `${base_dealer_url}?price=${encodeURIComponent(price)}` : base_dealer_url;
    await fetchFiltered(url);
  };

  const reset = () => {
    const selectElements = document.querySelectorAll('select');
    selectElements.forEach((select) => {
      select.selectedIndex = 0;
    });
    fetchCars();
  };

  useEffect(() => {
    fetchCars();
    fetchDealer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <Header />
      <h1 style={{ marginBottom: '20px', marginLeft: '10px' }}>Cars at {dealer.full_name}</h1>
      <div>
        <span style={{ marginLeft: '10px', paddingLeft: '10px' }}>Make</span>
        <select
          style={{ marginLeft: '10px', marginRight: '10px', paddingLeft: '10px', borderRadius: '10px' }}
          name="make"
          id="make"
          defaultValue="all"
          onChange={SearchCarsByMake}
        >
          {makes.length === 0 ? (
            <option value="all">No data found</option>
          ) : (
            <>
              <option value="all"> -- All -- </option>
              {makes.map((make, index) => (
                <option key={index} value={make}>
                  {make}
                </option>
              ))}
            </>
          )}
        </select>

        <span style={{ marginLeft: '10px', paddingLeft: '10px' }}>Model</span>
        <select
          style={{ marginLeft: '10px', marginRight: '10px', paddingLeft: '10px', borderRadius: '10px' }}
          name="model"
          id="model"
          defaultValue="all"
          onChange={SearchCarsByModel}
        >
          {models.length === 0 ? (
            <option value="all">No data found</option>
          ) : (
            <>
              <option value="all"> -- All -- </option>
              {models.map((model, index) => (
                <option key={index} value={model}>
                  {model}
                </option>
              ))}
            </>
          )}
        </select>

        <span style={{ marginLeft: '10px', paddingLeft: '10px' }}>Year</span>
        <select
          style={{ marginLeft: '10px', marginRight: '10px', paddingLeft: '10px', borderRadius: '10px' }}
          name="year"
          id="year"
          defaultValue="all"
          onChange={SearchCarsByYear}
        >
          <option value="all"> -- All -- </option>
          <option value="2024">2024 or newer</option>
          <option value="2023">2023 or newer</option>
          <option value="2022">2022 or newer</option>
          <option value="2021">2021 or newer</option>
          <option value="2020">2020 or newer</option>
        </select>

        <span style={{ marginLeft: '10px', paddingLeft: '10px' }}>Mileage</span>
        <select
          style={{ marginLeft: '10px', marginRight: '10px', paddingLeft: '10px', borderRadius: '10px' }}
          name="mileage"
          id="mileage"
          defaultValue="all"
          onChange={SearchCarsByMileage}
        >
          <option value="all"> -- All -- </option>
          <option value="50000">Under 50000</option>
          <option value="100000">50000 - 100000</option>
          <option value="150000">100000 - 150000</option>
          <option value="200000">150000 - 200000</option>
          <option value="200001">Over 200000</option>
        </select>

        <span style={{ marginLeft: '10px', paddingLeft: '10px' }}>Price</span>
        <select
          style={{ marginLeft: '10px', marginRight: '10px', paddingLeft: '10px', borderRadius: '10px' }}
          name="price"
          id="price"
          defaultValue="all"
          onChange={SearchCarsByPrice}
        >
          <option value="all"> -- All -- </option>
          <option value="20000">Under 20000</option>
          <option value="40000">20000 - 40000</option>
          <option value="60000">40000 - 60000</option>
          <option value="80000">60000 - 80000</option>
          <option value="80001">Over 80000</option>
        </select>

        <button style={{ marginLeft: '10px', paddingLeft: '10px', paddingRight: '10px' }} onClick={reset}>
          Reset
        </button>
      </div>

      <div style={{ marginLeft: '10px', marginRight: '10px', marginTop: '20px' }}>
        {cars.length === 0 ? (
          <p style={{ marginLeft: '10px', marginRight: '10px', marginTop: '20px' }}>{message}</p>
        ) : (
          <div>
            <hr />
            {cars.map((car) => (
              <div key={car._id}>
                <div>
                  <h3>{car.make} {car.model}</h3>
                  <p>Year: {car.year}</p>
                  <p>Mileage: {car.mileage}</p>
                  <p>Price: {car.price}</p>
                </div>
                <hr />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchCars;
