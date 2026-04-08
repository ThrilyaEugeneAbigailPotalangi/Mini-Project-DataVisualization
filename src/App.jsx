import "./App.css";
import { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  PieChart,
  Pie,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell
} from "recharts";

function App() {
  const [data, setData] = useState([]);

  const COLORS = ["#667eea", "#764ba2", "#ff7e5f", "#43cea2", "#f093fb"];

  useEffect(() => {
    Papa.parse("/mall_customers.csv", {
      download: true,
      header: true,
      complete: (result) => {
        const clean = result.data
          .filter(d => d.Gender && d.Age)
          .map(d => {
            const age = Number(d.Age);

            let ageGroup = "Teen";
            if (age >= 20 && age < 30) ageGroup = "Young Adult";
            else if (age >= 30 && age < 45) ageGroup = "Adult";
            else if (age >= 45 && age < 60) ageGroup = "Middle Age";
            else if (age >= 60) ageGroup = "Senior";

            let ageRange = "10-20";
            if (age > 20 && age <= 30) ageRange = "21-30";
            else if (age > 30 && age <= 40) ageRange = "31-40";
            else if (age > 40 && age <= 50) ageRange = "41-50";
            else if (age > 50) ageRange = "50+";

            return {
              ...d,
              age,
              ageGroup,
              ageRange
            };
          });

        setData(clean);
      }
    });
  }, []);

  if (!data.length) return <h2>Loading Dashboard...</h2>;

  
  const avgAge = data.reduce((sum, d) => sum + d.age, 0) / data.length;

  let male = 0, female = 0;
  data.forEach(d => {
    if (d.Gender === "Male") male++;
    else female++;
  });

  const dominantGender = male > female ? "Male" : "Female";

  const ageCount = {};
  data.forEach(d => {
    ageCount[d.age] = (ageCount[d.age] || 0) + 1;
  });

  const mostCommonAge = Object.entries(ageCount)
    .sort((a, b) => b[1] - a[1])[0][0];

  
  const genderData = [
    { name: "Male", value: male },
    { name: "Female", value: female }
  ];

  const ageGroupCount = {};
  data.forEach(d => {
    ageGroupCount[d.ageGroup] = (ageGroupCount[d.ageGroup] || 0) + 1;
  });

  const ageGroupData = Object.keys(ageGroupCount).map(k => ({
    name: k,
    value: ageGroupCount[k]
  }));

  const ageData = Object.keys(ageCount).map(k => ({
    age: k,
    total: ageCount[k]
  }));

  const ageRangeCount = {};
  data.forEach(d => {
    ageRangeCount[d.ageRange] = (ageRangeCount[d.ageRange] || 0) + 1;
  });

  const ageRangeData = Object.keys(ageRangeCount).map(k => ({
    range: k,
    total: ageRangeCount[k]
  }));

  const genderAgeGroup = {};
  data.forEach(d => {
    if (!genderAgeGroup[d.ageGroup]) {
      genderAgeGroup[d.ageGroup] = {
        group: d.ageGroup,
        Male: 0,
        Female: 0
      };
    }

    if (d.Gender === "Male") {
      genderAgeGroup[d.ageGroup].Male++;
    } else {
      genderAgeGroup[d.ageGroup].Female++;
    }
  });

  const genderAgeData = Object.values(genderAgeGroup);

  const topAgeGroup = Object.entries(ageGroupCount)
    .sort((a, b) => b[1] - a[1])[0][0];

  const topAgeRange = Object.entries(ageRangeCount)
    .sort((a, b) => b[1] - a[1])[0][0];

  const insights = [
    `Mayoritas customer adalah ${dominantGender}.`,
    `Kelompok umur terbanyak adalah ${topAgeGroup}.`,
    `Rentang umur paling dominan adalah ${topAgeRange}.`,
    `Umur yang paling sering muncul adalah ${mostCommonAge} tahun.`
  ];

  return (
    <div className="container">
      <h1>Customer Dashboard</h1>

      
      <div className="kpi">
        <div className="card">
          <h3>Total Customer</h3>
          <p>{data.length}</p>
        </div>

        <div className="card">
          <h3>Average Age</h3>
          <p>{avgAge.toFixed(1)}</p>
        </div>

        <div className="card">
          <h3>Dominant Gender</h3>
          <p>{dominantGender}</p>
        </div>

        <div className="card">
          <h3>Most Common Age</h3>
          <p>{mostCommonAge}</p>
        </div>
      </div>

      
      <div className="insight-box">
        <h3>Insight</h3>
        <ul>
          {insights.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      
      <div className="grid">

        <div className="chart-box">
          <h3>Gender Distribution</h3>
          <PieChart width={250} height={250}>
            <Pie data={genderData} dataKey="value" outerRadius={90} label>
              {genderData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        <div className="chart-box">
          <h3>Age Group</h3>
          <PieChart width={250} height={250}>
            <Pie data={ageGroupData} dataKey="value" outerRadius={90} label>
              {ageGroupData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        <div className="chart-box">
          <h3>Age Distribution</h3>
          <BarChart width={350} height={250} data={ageData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="age" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#667eea" />
          </BarChart>
        </div>

        <div className="chart-box">
          <h3>Age Range</h3>
          <BarChart width={300} height={250} data={ageRangeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#ff7e5f" />
          </BarChart>
        </div>

        <div className="chart-box">
          <h3>Gender by Age Group</h3>
          <BarChart width={350} height={250} data={genderAgeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="group" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="Male" fill="#4facfe" />
            <Bar dataKey="Female" fill="#f093fb" />
          </BarChart>
        </div>

      </div>

      
      <div className="table-box">
        <h3>Customer Data</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Gender</th>
              <th>Age</th>
              <th>Age Group</th>
              <th>Age Range</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 15).map((d, i) => (
              <tr key={i}>
                <td>{d.CustomerID}</td>
                <td>{d.Gender}</td>
                <td>{d.age}</td>
                <td>{d.ageGroup}</td>
                <td>{d.ageRange}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default App;