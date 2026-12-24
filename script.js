
(function () {
  const original = window.fetch.bind(window);
  const NEW_URL = "https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/NGA/ADM1/geoBoundaries-NGA-ADM1_simplified.geojson";
  window.fetch = async function (url, options) {
    if (!String(url).includes("ngaadmbndaadm1osgof")) return original(url, options);
    const response = await original(NEW_URL);
    if (!response.ok) return response;
    const geo = await response.json();
    geo.features.forEach(f => {
      if (/federal capital/i.test(f.properties.shapeName)) f.properties.shapeName = "FCT";
    });
    return new Response(JSON.stringify(geo));
  };
})();const h = React.createElement;const API_URL = "https://neip-backend.vercel.app";

function App() {
  const [activeTab, setActiveTab] = React.useState("Overview");
  const [search, setSearch] = React.useState("");
  const [states, setStates] = React.useState([]);
  const [indicators, setIndicators] = React.useState([]);
  const [projects, setProjects] = React.useState([]);
  const [summary, setSummary] = React.useState({});  const [selectedState, setSelectedState] = React.useState("");
  const [compareStateA, setCompareStateA] = React.useState("");
  const [compareStateB, setCompareStateB] = React.useState("");
  const [mapMetric, setMapMetric] = React.useState(
    "electricity_access_pct_synthetic"
  );

  const [projectStateFilter, setProjectStateFilter] = React.useState("All");
  const [projectTypeFilter, setProjectTypeFilter] = React.useState("All");
  const [projectStatusFilter, setProjectStatusFilter] = React.useState("All");
  const [projectSort, setProjectSort] = React.useState("name");

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const [adminEmail, setAdminEmail] = React.useState("");
  const [adminPassword, setAdminPassword] = React.useState("");
  const [adminToken, setAdminToken] = React.useState("");
  const [adminMessage, setAdminMessage] = React.useState("");
  const [adminCheckMessage, setAdminCheckMessage] = React.useState("");
  const [adminLoading, setAdminLoading] = React.useState(false);
const [uploadHistory, setUploadHistory] = React.useState([]);
const [uploadHistoryLoading, setUploadHistoryLoading] = React.useState(false);
const [uploadHistoryError, setUploadHistoryError] = React.useState("");
  const [uploadFile, setUploadFile] = React.useState(null);
  const [uploadMessage, setUploadMessage] = React.useState("");
  const [uploadLoading, setUploadLoading] = React.useState(false);
const [datasetVersions, setDatasetVersions] = React.useState(function () {
  try {
    const saved = JSON.parse(
      localStorage.getItem("neip_dataset_versions") || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
});
  const mapRef = React.useRef(null);
  const mapInstance = React.useRef(null);
  const markerLayer = React.useRef(null);
  const chartInstances = React.useRef([]);
const adminActivityRef = React.useRef(Date.now());const adminWarningRef = React.useRef(false);
  async function fetchEndpoint(endpoint) {
    const response = await fetch(API_URL + endpoint);
    if (!response.ok) throw new Error("Unable to load " + endpoint);
    return response.json();
  }

  function extractRows(result) {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.results)) return result.results;
    return [];
  }

  function getStateName(row) {
    if (!row) return "";
    const name =
      row.state_name ||
      row.name ||
      (typeof row.state === "string" ? row.state : "") ||
      (row.states && row.states.name) ||
      (row.state && row.state.name) ||
      "";
    return typeof name === "string" ? name.trim() : "";
  }

  function getIndicatorStateName(item) {
    if (!item) return "Unknown";
    const name =
      item.state_name ||
      item.name ||
      (typeof item.state === "string" ? item.state : "") ||
      (item.states && item.states.name) ||
      (item.state && item.state.name) ||
      "";
    return typeof name === "string" && name.trim() ? name.trim() : "Unknown";
  }

  function getIndicator(stateName) {
    if (!stateName) return undefined;
    const normalizedName = stateName.trim().toLowerCase();
    return indicators.find(function (item) {
      return getIndicatorStateName(item).toLowerCase() === normalizedName;
    });
  }

  function getProjectState(project) {
    return getStateName(project) || "Unknown";
  }

  function openStateProfile(stateName) {
    if (!stateName || stateName === "Unknown") return;
    setSelectedState(stateName);
    setActiveTab("State Details");
    setSearch("");
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        fetchEndpoint("/api/states"),
        fetchEndpoint("/api/indicators"),
        fetchEndpoint("/api/projects"),
        fetchEndpoint("/api/summary")
      ]);

      const stateRows = extractRows(results[0]);
      const indicatorRows = extractRows(results[1]);
      const projectRows = extractRows(results[2]);

      setStates(stateRows);
      setIndicators(indicatorRows);
      setProjects(projectRows);
      setSummary(results[3] || {});

      if (stateRows.length > 0) {
        setSelectedState(function (current) {
          return current || getStateName(stateRows[0]);
        });

        setCompareStateA(function (current) {
          return current || getStateName(stateRows[0]);
        });

        setCompareStateB(function (current) {
          return current ||
            getStateName(stateRows[1]) ||
            getStateName(stateRows[0]);
        });
      }
    } catch (err) {
      setError("Unable to load dashboard data. Please refresh the page.");
      console.error("Dashboard loading error:", err);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(function () {
    loadDashboard();
  }, []);

  function formatPercent(value) {
    if (value === null || value === undefined || value === "") return "—";
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(1) + "%" : "—";
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === "") return "—";
    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString() : "—";
  }

  function formatCurrency(value) {
    if (value === null || value === undefined || value === "") return "—";
    const number = Number(value);
    return Number.isFinite(number) ? "₦" + number.toLocaleString() : "—";
  }

  function downloadCSV(filename, rows) {
    if (!rows || !rows.length) {
      alert("There is no data available to export.");
      return;
    }

    const headers = Object.keys(rows[0]);

    function escapeCSV(value) {
      if (value === null || value === undefined) return "";
      const text = String(value);
      return '"' + text.replace(/"/g, '""') + '"';
    }

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map(function (row) {
        return headers.map(function (header) {
          return escapeCSV(row[header]);
        }).join(",");
      })
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function exportIndicators() {
    const rows = indicators.map(function (item) {
      return {
        State: getIndicatorStateName(item),
        Reporting_Year: item.reporting_year,
        Electricity_Access_Percent: item.electricity_access_pct_synthetic,
        Grid_Reliability_Percent: item.grid_supply_reliability_pct_synthetic,
        Clean_Cooking_Access_Percent: item.clean_cooking_access_pct_synthetic,
        Mini_Grid_Sites: item.mini_grid_sites_synthetic,
        Solar_Public_Facility_Projects: item.solar_public_facility_projects_synthetic,
        Illustrative_Average_Tariff: item.illustrative_average_tariff_ngn_kwh,
        Data_Status: item.data_status
      };
    });

    downloadCSV("NEIP_State_Indicators.csv", rows);
  }

  function exportProjects() {
    const rows = filteredProjects.map(function (project) {
      return {
        Project_Name: project.project_name,
        State: getProjectState(project),
        Project_Type: project.project_type,
        Status: project.status,
        Capacity_kW: project.capacity_kw,
        Estimated_Beneficiaries: project.beneficiaries_estimate
      };
    });

    downloadCSV("NEIP_Filtered_Energy_Projects.csv", rows);
  }

  function exportComparison() {
    if (
      !comparisonIndicatorA ||
      !comparisonIndicatorB ||
      compareStateA === compareStateB
    ) {
      alert("Select two different states with available data.");
      return;
    }

    const rows = comparisonMetrics.map(function (item) {
      const valueA = numericValue(comparisonIndicatorA[item.field]);
      const valueB = numericValue(comparisonIndicatorB[item.field]);

      return {
        Indicator: item.label,Data_Classification: "Synthetic demonstration data — not official statistics",
        First_State: compareStateA,
        First_State_Value: valueA,
        Second_State: compareStateB,
        Second_State_Value: valueB,
        Absolute_Difference:
          valueA === null || valueB === null
            ? ""
            : Math.abs(valueA - valueB)
      };
    });

    downloadCSV(
      "NEIP_State_Comparison_" +
      compareStateA.replace(/\s+/g, "_") + "_vs_" +
      compareStateB.replace(/\s+/g, "_") + ".csv",
      rows
    );
  }

  function exportStateProfile() {
    if (!selectedIndicator) {
      alert("No state profile is available to export.");
      return;
    }

    const stateProjects = projects.filter(function (project) {
      return getProjectState(project).toLowerCase() ===
        selectedState.toLowerCase();
    });

    const rows = [{
      Record_Type: "State Indicators",
      State: selectedState,
      Reporting_Year: selectedIndicator.reporting_year,Data_Classification: "Synthetic demonstration data — not official statistics",
      Electricity_Access_Percent: selectedIndicator.electricity_access_pct_synthetic,
      Grid_Reliability_Percent: selectedIndicator.grid_supply_reliability_pct_synthetic,
      Clean_Cooking_Access_Percent: selectedIndicator.clean_cooking_access_pct_synthetic,
      Mini_Grid_Sites: selectedIndicator.mini_grid_sites_synthetic,
      Solar_Public_Facility_Projects: selectedIndicator.solar_public_facility_projects_synthetic,
      Illustrative_Average_Tariff: selectedIndicator.illustrative_average_tariff_ngn_kwh,
      Project_Name: "",
      Project_Type: "",
      Project_Status: "",
      Capacity_kW: "",
      Estimated_Beneficiaries: ""
    }];

    stateProjects.forEach(function (project) {
      rows.push({
        Record_Type: "Energy Project",
        State: selectedState,Data_Classification: "Synthetic demonstration data — not official statistics",
        Reporting_Year: "",
        Electricity_Access_Percent: "",
        Grid_Reliability_Percent: "",
        Clean_Cooking_Access_Percent: "",
        Mini_Grid_Sites: "",
        Solar_Public_Facility_Projects: "",
        Illustrative_Average_Tariff: "",
        Project_Name: project.project_name,
        Project_Type: project.project_type,
        Project_Status: project.status,
        Capacity_kW: project.capacity_kw,
        Estimated_Beneficiaries: project.beneficiaries_estimate
      });
    });

    downloadCSV(
      "NEIP_" + selectedState.replace(/\s+/g, "_") + "_Profile.csv",
      rows
    );
  }

  function numericValue(value) {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function average(field) {
    const values = indicators
      .map(function (item) {
        return numericValue(item[field]);
      })
      .filter(function (value) {
        return value !== null;
      });

    if (!values.length) return 0;

    return values.reduce(function (total, value) {
      return total + value;
    }, 0) / values.length;
  }

  function metric(label, value, description) {
    return h(
      "div",
      { className: "metric-card", key: label },
      h("p", { className: "metric-label" }, label),
      h("h2", { className: "metric-value" }, value),
      h("p", { className: "metric-description" }, description)
    );
  }

  function navigationItem(label, icon) {
    return h(
      "button",
      {
        key: label,
        className: "nav-item" + (activeTab === label ? " active" : ""),
        onClick: function () {
          setActiveTab(label);
          setSearch("");
        }
      },
      h("span", { className: "nav-icon" }, icon),
      h("span", null, label)
    );
  }

  function chartCard(title, canvasId) {
    return h(
      "div",
      { className: "chart-card", key: canvasId },
      h("h3", null, title),
      h("div", { className: "chart-container" },
        h("canvas", { id: canvasId })
      )
    );
  }

  function stateSelect(value, setter, label) {
    return h(
      "div",
      { className: "form-group" },
      h("label", null, label),
      h(
        "select",
        {
          value: value,
          onChange: function (event) {
            setter(event.target.value);
          }
        },
        states.map(function (state, index) {
          const name = getStateName(state);
          if (!name) return null;

          return h(
            "option",
            { key: state.id || name || index, value: name },
            name
          );
        })
      )
    );
  }

  function uniqueProjectValues(field) {
    return Array.from(new Set(
      projects
        .map(function (project) {
          return project[field];
        })
        .filter(function (value) {
          return value !== null &&
            value !== undefined &&
            String(value).trim() !== "";
        })
        .map(function (value) {
          return String(value);
        })
    )).sort();
  }

  function filterSelect(label, value, setter, options) {
    return h("div", { className: "form-group" },
      h("label", null, label),
      h("select", {
        value: value,
        onChange: function (event) {
          setter(event.target.value);
        }
      },
        h("option", { value: "All" }, "All"),
        options.map(function (option) {
          return h("option", {
            key: option,
            value: option
          }, option);
        })
      )
    );
  }

  // ADMIN LOGIN
  function adminLogin(event) {
    event.preventDefault();
    setAdminLoading(true);
    setAdminMessage("");
    setAdminCheckMessage("");

    fetch(API_URL + "/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: adminEmail,
        password: adminPassword
      })
    })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) {
            throw new Error(data.error || "Administrator login failed.");
          }
          return data;
        });
      })
      .then(function (data) {
        if (!data.access_token) {
          throw new Error("No administrator token was returned.");
        }

        setAdminToken(data.access_token);loadUploadHistory(data.access_token);
        setAdminMessage("Administrator login successful.");
        setAdminCheckMessage("");
        setAdminPassword("");
      })
      .catch(function (err) {
        setAdminMessage(err.message);
      })
      .finally(function () {
        setAdminLoading(false);
      });  }
  // VERIFY ADMIN PERMISSIONS
  async function checkAdminAccess() {
    if (!adminToken) {
      setAdminCheckMessage("Please log in first.");
      return;
    }

    setAdminLoading(true);
    setAdminCheckMessage("");

    try {
      const response = await fetch(API_URL + "/api/admin/check", {
        method: "GET",
        headers: { Authorization: "Bearer " + adminToken }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Administrator verification failed.");
      }

      setAdminCheckMessage(        data.message || "Administrator permissions verified."
      );
    } catch (err) {
      setAdminCheckMessage(err.message);
    } finally {
      setAdminLoading(false);
    }
  }// LOAD SERVER-BACKED UPLOAD AUDIT HISTORY
async function loadUploadHistory(token) {
  const authToken = token || adminToken;

  if (!authToken) return;

  setUploadHistoryLoading(true);
  setUploadHistoryError("");

  try {
    const response = await fetch(
      API_URL + "/api/admin/upload-history",
      {
        method: "GET",
        headers: {
          Authorization: "Bearer " + authToken
        }
      }
    );

    const data = await response.json();

setUploadHistoryError(
  "DEBUG RESPONSE: " + JSON.stringify(data)
);

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to load upload history."
      );
    }

    const records =
      Array.isArray(data) ? data :
      Array.isArray(data.history) ? data.history :
      Array.isArray(data.uploads) ? data.uploads :
      Array.isArray(data.data) ? data.data :
      Array.isArray(data.results) ? data.results : [];

    setUploadHistory(records);

  } catch (error) {
    setUploadHistoryError(error.message);
  } finally {
    setUploadHistoryLoading(false);
  }
}
// SAVE SUCCESSFUL DATASET VERSION
function recordDatasetVersion(version) {
  if (!version || !version.csv) return;

  let next = [version].concat(datasetVersions).slice(0, 3);

  while (next.length) {
    try {
      localStorage.setItem(
        "neip_dataset_versions",
        JSON.stringify(next)
      );
      setDatasetVersions(next);
      return;
    } catch (error) {
      next = next.slice(0, -1);
    }
  }

  setUploadMessage(
    "Upload succeeded, but browser storage was full. This version could not be archived."
  );
}

// DOWNLOAD AN ARCHIVED DATASET VERSION
function downloadDatasetVersion(version) {
  const blob = new Blob(["\uFEFF" + version.csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = version.fileName || "NEIP_Dataset_Version.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}
  // UPLOAD DATASET
  async function uploadDataset(event) {
    event.preventDefault();
    setUploadMessage("");

    if (!adminToken) {
      setUploadMessage("Please log in as an administrator first.");
      return;
    }

    if (!uploadFile) {
      setUploadMessage("Please select a CSV file.");      return;
    }

    if (!uploadFile.name.toLowerCase().endsWith(".csv")) {
      setUploadMessage("Only CSV files are accepted.");      return;
    }

    if (uploadFile.size > 5 * 1024 * 1024) {
      setUploadMessage("File exceeds the 5 MB limit.");
      return;
    }

    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      const response = await fetch(API_URL + "/api/admin/upload", {
        method: "POST",
        headers: { Authorization: "Bearer " + adminToken },
        body: formData
      });

       const data = await response.json().catch(function () {
  return {};
});

setUploadHistoryError(
  "DEBUG RESPONSE: " + JSON.stringify(data, null, 2)
);

if (!response.ok) {
  throw new Error(
    data.error || data.message || "Dataset upload failed."
  );
}

      setUploadMessage(data.message || "Dataset uploaded successfully.");recordDatasetVersion(window.NEIP_LAST_UPLOAD_VERSION);
      setUploadFile(null);

      const fileInput = document.getElementById("datasetFile");
      if (fileInput) fileInput.value = "";

      await loadDashboard(); await loadUploadHistory();   } catch (err) {
      setUploadMessage(err.message || "Unable to upload dataset.");
      console.error("Dataset upload error:", err);
    } finally {
      setUploadLoading(false);
    }
  }

  async function adminLogout() {
  const token = adminToken;

  let logoutMessage = "You have been logged out.";

  if (token) {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/logout`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        logoutMessage =
          result.error ||
          "Server logout failed. Your local session was cleared.";
      }

    } catch (error) {
      console.error("Logout error:", error);

      logoutMessage =
        "Could not contact the server. Your local session was cleared.";
    }
  }

  setAdminToken("");
  setAdminMessage(logoutMessage);
  setAdminCheckMessage("");
  setAdminEmail("");
  setAdminPassword("");
  setUploadFile(null);
  setUploadMessage("");
  }
// ADMIN INACTIVITY TIMEOUT
React.useEffect(function () {
  if (!adminToken) return;

  adminActivityRef.current = Date.now();
  adminWarningRef.current = false;

  function recordActivity() {
    adminActivityRef.current = Date.now();
    adminWarningRef.current = false;
  }

  function recordActivity() {
    adminActivityRef.current = Date.now();
  }

  const activityEvents = [
    "mousedown",
    "mousemove",
    "keydown",
    "touchstart",
    "scroll",
    "click"
  ];

  activityEvents.forEach(function (eventName) {
    window.addEventListener(eventName, recordActivity);
  });

  const inactivityTimer = window.setInterval(function () {
    const inactiveFor = Date.now() - adminActivityRef.current;

    if (inactiveFor >= 15 * 60 * 1000) {
  adminLogout();
  setAdminMessage(
    "Administrator session expired after 15 minutes of inactivity."
  );
} else if (
  inactiveFor >= 14 * 60 * 1000 &&
  !adminWarningRef.current
) {
  adminWarningRef.current = true;
  setAdminMessage(
    "Warning: Your administrator session will expire in one minute. Interact with the page to remain logged in."
  );
    }
  }, 30000);

  return function () {
    activityEvents.forEach(function (eventName) {
      window.removeEventListener(eventName, recordActivity);
    });

    window.clearInterval(inactivityTimer);
  };
}, [adminToken]);
  // MAP METRIC CONFIGURATION
  const mapMetrics = [
    {
      label: "Electricity Access",
      field: "electricity_access_pct_synthetic"    },
    {
      label: "Grid Reliability",
      field: "grid_supply_reliability_pct_synthetic"
    },
    {
      label: "Clean Cooking Access",
      field: "clean_cooking_access_pct_synthetic"
    }
  ];

  function getMapMetricLabel() {
    const found = mapMetrics.find(function (item) {
      return item.field === mapMetric;
    });
    return found ? found.label : "Electricity Access";
  }

  function getMapColor(value) {
    if (value === null || value === undefined) return "#64748b";
    if (value < 40) return "#dc2626";
    if (value < 60) return "#d97706";
    return "#16a34a";
  }

  // LEAFLET MAP
  React.useEffect(function () {
    if (
      activeTab !== "Overview" ||
      loading ||
      !mapRef.current ||
      !window.L ||
      states.length === 0
    ) return;
    // Rebuild the map if React has created a new map box.
    if (mapInstance.current && mapInstance.current.getContainer() !== mapRef.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }
    if (!mapInstance.current) {
      mapInstance.current = window.L.map(mapRef.current).setView(
        [9.082, 8.6753],
        6
      );

      window.L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {          attribution: "&copy; OpenStreetMap contributors"
        }
      ).addTo(mapInstance.current);

      markerLayer.current = window.L.layerGroup().addTo(
        mapInstance.current
      );
    }

    markerLayer.current.clearLayers();
// Nigeria state boundary choropleth layer
let boundaryRequestCancelled = false;

const boundaryGeoJSON =
  "https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/NGA/ADM1/geoBoundaries-NGA-ADM1_simplified.geojson";

fetch(boundaryGeoJSON)
  .then(function(response) {
    if (!response.ok) {
      throw new Error("Unable to load Nigeria state boundaries");
    }
    return response.json();
  })
  .then(function(geoData) {
    if (boundaryRequestCancelled || !mapInstance.current) return;

    window.L.geoJSON(geoData, {
      style: function(feature) {
        const properties = feature.properties || {};

        const featureName =
          properties.shapeName ||
          properties.shapeName_en ||
          properties.NAME_1 ||
          properties.name;

        const indicator = getIndicator(featureName);
        const value = indicator
          ? numericValue(indicator[mapMetric])
          : null;

        return {
          color: "#ffffff",
          weight: 1.2,
          fillColor: getMapColor(value),
          fillOpacity: 0.48
        };
      },

      onEachFeature: function(feature, layer) {
        const properties = feature.properties || {};

        const stateName =
          properties.shapeName ||
          properties.shapeName_en ||
          properties.NAME_1 ||
          properties.name;

        if (!stateName) return;

        const indicator = getIndicator(stateName);
        if (!indicator) return;

        const value = numericValue(indicator[mapMetric]);

        const popup = document.createElement("div");
        const heading = document.createElement("strong");

        heading.textContent = stateName;
        popup.appendChild(heading);

        const paragraph = document.createElement("p");
        paragraph.textContent =
          getMapMetricLabel() + ": " + formatPercent(value);

        popup.appendChild(paragraph);

        layer.bindPopup(popup);

        layer.on("click", function() {
          openStateProfile(stateName);
        });
      }
    }).addTo(mapInstance.current);
  })
  .catch(function(error) {
    console.error("NEIP boundary map:", error);
  });
    states.forEach(function (state) {
      const stateName = getStateName(state);
      if (!stateName) return;

      const indicator = getIndicator(stateName);
      if (!indicator) return;

      const latitude = Number(state.latitude || state.lat);
      const longitude = Number(
        state.longitude || state.long || state.lng
      );

      const selectedValue = numericValue(indicator[mapMetric]);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
      ) return;

      const markerColor = getMapColor(selectedValue);

      const marker = window.L.circleMarker(
        [latitude, longitude],
        {
          radius: 8,
          color: markerColor,
          fillColor: markerColor,
          fillOpacity: 0.85,
          weight: 2
        }      );

      const popup = document.createElement("div");
      const heading = document.createElement("strong");
      heading.textContent = stateName;
      popup.appendChild(heading);

      const selectedMetricParagraph = document.createElement("p");
      selectedMetricParagraph.textContent =
        getMapMetricLabel() + ": " + formatPercent(selectedValue);
      popup.appendChild(selectedMetricParagraph);

      [
        ["Electricity access", indicator.electricity_access_pct_synthetic],
        ["Grid reliability", indicator.grid_supply_reliability_pct_synthetic],
        ["Clean cooking", indicator.clean_cooking_access_pct_synthetic]
      ].forEach(function (detail) {
        const paragraph = document.createElement("p");
        paragraph.textContent =
          detail[0] + ": " + formatPercent(detail[1]);
        popup.appendChild(paragraph);
      });

      marker.bindPopup(popup);

      marker.on("click", function () {
        openStateProfile(stateName);
      });

      marker.addTo(markerLayer.current);
    });

    mapInstance.current.invalidateSize();

    return function () {
  boundaryRequestCancelled = true;

  if (mapInstance.current) {
    mapInstance.current.invalidateSize();
  }
};
  }, [activeTab, loading, states, indicators, mapMetric]);

  // ANALYTICS CHARTS
  React.useEffect(function () {
    if (loading || !window.Chart || indicators.length === 0) return;

    chartInstances.current.forEach(function (chart) {
      chart.destroy();
    });

    chartInstances.current = [];

    function saveChart(chart) {
      chartInstances.current.push(chart);
    }

    function sortedRecords(field, limit) {
      return indicators
        .map(function (item) {
          return {
            name: getIndicatorStateName(item),
            value: numericValue(item[field])
          };
        })
        .filter(function (record) {
          return record.value !== null;
        })
        .sort(function (a, b) {
          return b.value - a.value;
        })
        .slice(0, limit || indicators.length);
    }

    function createRankedChart(
      canvasId, field, label, color, limit, maxValue, suffix
    ) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;

      const records = sortedRecords(field, limit);

      saveChart(new window.Chart(canvas, {
        type: "bar",
        data: {
          labels: records.map(function (record) {
            return record.name;
          }),
          datasets: [{
            label: label,
            data: records.map(function (record) {
              return record.value;
            }),
            backgroundColor: color,
            borderRadius: 5,
            borderSkipped: false
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return label + ": " +
                    context.parsed.x.toFixed(1) + (suffix || "");
                }
              }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              max: maxValue,
              ticks: {
                callback: function (value) {
                  return value + (suffix || "");
                }
              }
            },
            y: {
              ticks: {
                autoSkip: false,
                font: { size: 10 }
              }
            }
          }
        }
      }));
    }

    function createSelectedStateChart() {
      const canvas = document.getElementById("selectedStateChart");
      if (!canvas) return;

      const selected = getIndicator(selectedState);
      if (!selected) return;

      const fields = [
        {
          label: "Electricity access",
          field: "electricity_access_pct_synthetic"
        },
        {
          label: "Grid reliability",
          field: "grid_supply_reliability_pct_synthetic"
        },
        {
          label: "Clean cooking",
          field: "clean_cooking_access_pct_synthetic"
        }
      ];

      saveChart(new window.Chart(canvas, {
        type: "bar",
        data: {
          labels: fields.map(function (entry) {
            return entry.label;
          }),
          datasets: [
            {
              label: selectedState,
              data: fields.map(function (entry) {
                return numericValue(selected[entry.field]) || 0;
              }),
              backgroundColor: "#187653",
              borderRadius: 5
            },
            {
              label: "Dataset average",
              data: fields.map(function (entry) {
                return average(entry.field);
              }),
              backgroundColor: "#d99524",
              borderRadius: 5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: function (value) {
                  return value + "%";
                }
              }
            }
          }
        }
      }));
    }

    function createInfrastructureChart() {
      const canvas = document.getElementById("infrastructureChart");
      if (!canvas) return;

      const records = indicators
        .map(function (item) {
          return {
            name: getIndicatorStateName(item),
            miniGrid: numericValue(item.mini_grid_sites_synthetic),
            solar: numericValue(
              item.solar_public_facility_projects_synthetic
            )
          };
        })
        .filter(function (record) {
          return record.miniGrid !== null || record.solar !== null;
        })
        .sort(function (a, b) {
          return ((b.miniGrid || 0) + (b.solar || 0)) -
            ((a.miniGrid || 0) + (a.solar || 0));
        })
        .slice(0, 15);

      saveChart(new window.Chart(canvas, {
        type: "bar",
        data: {
          labels: records.map(function (record) {
            return record.name;
          }),
          datasets: [
            {
              label: "Mini-grid sites",
              data: records.map(function (record) {
                return record.miniGrid || 0;
              }),
              backgroundColor: "#187653",
              borderRadius: 4
            },
            {
              label: "Solar public-facility projects",
              data: records.map(function (record) {
                return record.solar || 0;
              }),
              backgroundColor: "#d99524",
              borderRadius: 4
            }
          ]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { precision: 0 }
            },
            y: {
              ticks: {
                autoSkip: false,
                font: { size: 10 }
              }
            }
          }
        }
      }));
    }

    function createProjectChart() {
      const canvas = document.getElementById("projectChart");
      if (!canvas) return;

      const counts = {};

      projects.forEach(function (project) {
        const type = project.project_type || "Other";
        counts[type] = (counts[type] || 0) + 1;
      });

      saveChart(new window.Chart(canvas, {
        type: "doughnut",
        data: {
          labels: Object.keys(counts),
          datasets: [{
            data: Object.values(counts),
            backgroundColor: [
              "#187653", "#d99524", "#3979bd", "#7b61a8",
              "#d66b55", "#6b9c8b", "#8795a1"
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } }
        }
      }));
    }

    function createComparisonChart() {
      const canvas = document.getElementById("comparisonChart");
      if (!canvas) return;

      const stateA = getIndicator(compareStateA);
      const stateB = getIndicator(compareStateB);

      if (!stateA || !stateB) return;

      const fields = [
        {
          label: "Electricity access",
          field: "electricity_access_pct_synthetic"
        },
        {
          label: "Grid reliability",
          field: "grid_supply_reliability_pct_synthetic"
        },
        {
          label: "Clean cooking",
          field: "clean_cooking_access_pct_synthetic"
        }
      ];

      saveChart(new window.Chart(canvas, {
        type: "bar",
        data: {
          labels: fields.map(function (entry) {
            return entry.label;
          }),
          datasets: [
            {
              label: compareStateA,
              data: fields.map(function (entry) {
                return numericValue(stateA[entry.field]) || 0;
              }),
              backgroundColor: "#187653",
              borderRadius: 5
            },
            {
              label: compareStateB,
              data: fields.map(function (entry) {
                return numericValue(stateB[entry.field]) || 0;
              }),
              backgroundColor: "#d99524",
              borderRadius: 5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: function (value) {
                  return value + "%";
                }
              }
            }
          }
        }
      }));
    }

    function createProjectStatusChart() {
      const canvas = document.getElementById("projectStatusChart");
      if (!canvas) return;

      const counts = {};

      projects.forEach(function (project) {
        const status = project.status || "Unspecified";
        counts[status] = (counts[status] || 0) + 1;
      });

      saveChart(new window.Chart(canvas, {
        type: "doughnut",
        data: {
          labels: Object.keys(counts),
          datasets: [{
            data: Object.values(counts),
            backgroundColor: [
              "#187653", "#d99524", "#3979bd",
              "#7b61a8", "#d66b55", "#8795a1"
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } }
        }
      }));
    }

    function createProjectCapacityChart() {
      const canvas = document.getElementById("projectCapacityChart");
      if (!canvas) return;

      const totals = {};

      projects.forEach(function (project) {
        const name = getProjectState(project);
        const capacity = numericValue(project.capacity_kw);

        if (capacity === null) return;
        totals[name] = (totals[name] || 0) + capacity;
      });

      const records = Object.keys(totals)
        .map(function (name) {
          return { name: name, value: totals[name] };
        })
        .sort(function (a, b) {
          return b.value - a.value;
        })
        .slice(0, 15);

      saveChart(new window.Chart(canvas, {
        type: "bar",
        data: {
          labels: records.map(function (record) {
            return record.name;
          }),
          datasets: [{
            label: "Project capacity (kW)",
            data: records.map(function (record) {
              return record.value;
            }),
            backgroundColor: "#3979bd",
            borderRadius: 5
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { beginAtZero: true },
            y: {
              ticks: {
                autoSkip: false,
                font: { size: 10 }
              }
            }
          }
        }
      }));
    }

    if (activeTab === "Overview") {
      createRankedChart(
        "electricityChart",
        "electricity_access_pct_synthetic",
        "Electricity access",
        "#3979bd",
        15,
        100,
        "%"
      );
      createProjectChart();
    }

    if (activeTab === "State Analysis") {
      createRankedChart(
        "stateElectricityChart",
        "electricity_access_pct_synthetic",
        "Electricity access",
        "#3979bd",
        indicators.length,
        100,
        "%"
      );

      createRankedChart(
        "stateReliabilityChart",
        "grid_supply_reliability_pct_synthetic",
        "Grid reliability",
        "#187653",
        indicators.length,
        100,
        "%"
      );

      createRankedChart(
        "stateCookingChart",
        "clean_cooking_access_pct_synthetic",
        "Clean cooking access",
        "#d99524",
        indicators.length,
        100,
        "%"
      );

      createInfrastructureChart();

      createRankedChart(
        "statePerformanceChart",
        "electricity_access_pct_synthetic",
        "Electricity access",        "#3979bd",
        10,
        100,
        "%"
      );
    }

    if (activeTab === "State Details") {
      createSelectedStateChart();
    }

    if (activeTab === "State Comparison") {
      createComparisonChart();
    }

    if (activeTab === "Energy Projects") {
      createProjectStatusChart();
      createProjectCapacityChart();
      createProjectChart();
    }

    return function () {
      chartInstances.current.forEach(function (chart) {
        chart.destroy();
      });      chartInstances.current = [];
    };
  }, [
    activeTab,
    loading,
    indicators,
    projects,
    selectedState,
    compareStateA,
    compareStateB
  ]);
const rankedStates = states
  .map(function(state) {
    const name = getStateName(state);
    const indicator = name ? getIndicator(name) : null;

    return {
      name: name,
      value: indicator
        ? numericValue(indicator[mapMetric])
        : null
    };
  })
  .filter(function(item) {
    return item.name &&
      item.value !== null &&
      Number.isFinite(item.value);
  })
  .sort(function(a, b) {
    return b.value - a.value;
  });

const topFiveStates = rankedStates.slice(0, 5);
const bottomFiveStates = rankedStates.slice(-5).reverse();
  const selectedIndicator = getIndicator(selectedState);
  const comparisonIndicatorA = getIndicator(compareStateA);
  const comparisonIndicatorB = getIndicator(compareStateB);

  // PROJECT FILTERING AND SORTING
  const filteredProjects = projects
    .filter(function (project) {
      const searchText = (
        (project.project_name || "") + " " +
        (project.project_type || "") + " " +
        getProjectState(project) + " " +
        (project.status || "")
      ).toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesState = projectStateFilter === "All" ||
        getProjectState(project) === projectStateFilter;
      const matchesType = projectTypeFilter === "All" ||
        String(project.project_type || "Unspecified") === projectTypeFilter;
      const matchesStatus = projectStatusFilter === "All" ||
        String(project.status || "Unspecified") === projectStatusFilter;

      return matchesSearch &&
        matchesState &&
        matchesType &&
        matchesStatus;
    })
    .slice()
    .sort(function (a, b) {
      if (projectSort === "capacity") {
        return (numericValue(b.capacity_kw) || 0) -
          (numericValue(a.capacity_kw) || 0);
      }

      if (projectSort === "beneficiaries") {
        return (numericValue(b.beneficiaries_estimate) || 0) -
          (numericValue(a.beneficiaries_estimate) || 0);
      }

      if (projectSort === "state") {
        return getProjectState(a).localeCompare(getProjectState(b));
      }

      if (projectSort === "status") {
        return String(a.status || "").localeCompare(String(b.status || ""));
      }

      return String(a.project_name || "").localeCompare(
        String(b.project_name || "")
      );
    });

  const filteredCapacity = filteredProjects.reduce(function (total, project) {
    return total + (numericValue(project.capacity_kw) || 0);
  }, 0);

  const filteredBeneficiaries = filteredProjects.reduce(function (
    total, project
  ) {
    return total + (numericValue(project.beneficiaries_estimate) || 0);
  }, 0);

  const projectTypes = uniqueProjectValues("project_type");
  const projectStatuses = uniqueProjectValues("status");

  // STATE COMPARISON METRICS
  const comparisonMetrics = [
    {
      label: "Electricity Access",
      field: "electricity_access_pct_synthetic",
      format: formatPercent,
      higherIsBetter: true
    },
    {
      label: "Grid Supply Reliability",
      field: "grid_supply_reliability_pct_synthetic",
      format: formatPercent,
      higherIsBetter: true
    },
    {
      label: "Clean Cooking Access",
      field: "clean_cooking_access_pct_synthetic",
      format: formatPercent,
      higherIsBetter: true
    },
    {
      label: "Mini-grid Sites",
      field: "mini_grid_sites_synthetic",
      format: formatNumber,
      higherIsBetter: true
    },
    {
      label: "Solar Public-Facility Projects",
      field: "solar_public_facility_projects_synthetic",
      format: formatNumber,
      higherIsBetter: true
    },
    {
      label: "Illustrative Average Tariff",
      field: "illustrative_average_tariff_ngn_kwh",
      format: formatCurrency,
      higherIsBetter: false
    }
  ];

  function countProjectsForState(stateName) {
    return projects.filter(function (project) {
      return getProjectState(project).toLowerCase() ===
        String(stateName || "").toLowerCase();
    }).length;
  }

  // OVERVIEW PAGE
  function renderOverview() {
    return h(
      "div",
      { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "Nigeria Energy Overview"),
        h("p", null, "Energy access indicators across Nigerian states.")
      ),

      h("div", { className: "metrics-grid" },
        metric("States Covered",
          summary.statesCovered || states.length,
          "36 states and the FCT"),
        metric("Energy Projects",
          summary.totalProjects || projects.length,
          "Demonstration project records"),
        metric("Average Electricity Access",
          formatPercent(summary.averageElectricityAccess !== undefined
            ? summary.averageElectricityAccess
            : average("electricity_access_pct_synthetic")),
          "Across states in this dataset"),
        metric("Average Grid Reliability",
          formatPercent(summary.averageGridReliability !== undefined
            ? summary.averageGridReliability
            : average("grid_supply_reliability_pct_synthetic")),
          "Across states in this dataset")
      ),

      h("div", { className: "content-grid" },
        h("div", { className: "panel map-panel" },
          h("div", { className: "panel-heading" },
            h("h3", null, "Interactive Energy Access Map"),
            h("p", null, "Choose an indicator to change the map colours.")
          ),

          h("div", { className: "form-group" },
            h("label", null, "Map indicator"),
            h("select", {
              value: mapMetric,
              onChange: function (event) {
                setMapMetric(event.target.value);
              }
            },
              mapMetrics.map(function (item) {
                return h("option", {
                  key: item.field,
                  value: item.field
                }, item.label);
              })
            )
          ),

          h("div", {
            id: "nigeriaMap",
            ref: mapRef,
            className: "map-container"
          }),

          h("div", { className: "map-legend" },
            h("span", null, "Below 40%"),
            h("span", null, "40–59.9%"),
            h("span", null, "60% and above"),
            h("span", null, "Grey: unavailable")
          ),

          h("p", { className: "metric-description" },
            "Map colours represent " + getMapMetricLabel() +
            ". Select a marker to open its state profile.")
        ),

        h("div", { className: "panel state-panel" },
          h("h3", null, "Selected State"),          stateSelect(selectedState, setSelectedState, "Choose a state"),

          selectedIndicator
            ? h("div", { className: "state-details" },
                h("p", null, "Electricity access"),
                h("h2", null,
                  formatPercent(selectedIndicator.electricity_access_pct_synthetic)),
                h("p", null, "Grid reliability"),
                h("strong", null,
                  formatPercent(selectedIndicator.grid_supply_reliability_pct_synthetic)),
                h("p", null, "Clean cooking access"),
                h("strong", null,
                  formatPercent(selectedIndicator.clean_cooking_access_pct_synthetic)),
                h("p", null, "Mini-grid sites"),
                h("strong", null,
                  formatNumber(selectedIndicator.mini_grid_sites_synthetic)),
                h("button", {
                  type: "button",
                  onClick: function () {
                    openStateProfile(selectedState);
                  }
                }, "Open Full State Profile")
              )
            : h("p", null, "Select a state to view its indicators.")
        )
      ),
h("div", { className: "charts-grid" },

  h("div", { className: "chart-card" },
    h("h3", null,"Top 5 States by " + getMapMetricLabel()),
    topFiveStates.map(function(item, index) {
      return h("div", {
        key: "top-" + item.name,className: "ranking-row",
        className: "ranking-item",
        onClick: function() {
          openStateProfile(item.name);
        },
        style: {
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
          cursor: "pointer",
          borderBottom: "1px solid #e5e7eb"
        }
      },
        h("span", null,
          (index + 1) + ". " + item.name
        ),
        h("strong", null, formatPercent(item.value))
      );
    })
  ),

  h("div", { className: "chart-card" },
    h("h3", null,"Bottom 5 States by " + getMapMetricLabel()),
    bottomFiveStates.map(function(item, index) {
      return h("div", {
        key: "bottom-" + item.name,className: "ranking-row",
        className: "ranking-item",
        onClick: function() {
          openStateProfile(item.name);
        },
        style: {
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
          cursor: "pointer",
          borderBottom: "1px solid #e5e7eb"
        }
      },
        h("span", null,
          (index + 1) + ". " + item.name
        ),
        h("strong", null, formatPercent(item.value))
      );
    })
  )
),
      h("div", { className: "charts-grid" },
        chartCard("Top States by Electricity Access", "electricityChart"),
        chartCard("Energy Projects by Type", "projectChart")
      )
    );
  }

  // STATE ANALYSIS PAGE
  function renderStateAnalysis() {
    return h(
      "div",
      { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "State Analysis"),
        h("p", null, "Compare energy indicators across all states.")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Export State Indicators"),
        h("p", null, "Download all available state indicator records as CSV."),
        h("button", {
          type: "button",
          onClick: exportIndicators
        }, "Download State Indicators CSV")
      ),

      h("div", { className: "charts-grid" },
        chartCard("Electricity Access Ranking", "stateElectricityChart"),
        chartCard("Grid Supply Reliability Ranking", "stateReliabilityChart"),
        chartCard("Clean Cooking Access Ranking", "stateCookingChart"),
        chartCard("Mini-grid and Solar Projects by State", "infrastructureChart"),
        chartCard("Top 10 States — Electricity Access", "statePerformanceChart")
      ),

      h("div", { className: "metrics-grid" },
        metric("Average Electricity Access",
          formatPercent(average("electricity_access_pct_synthetic")),
          "Dataset average"),
        metric("Average Grid Reliability",
          formatPercent(average("grid_supply_reliability_pct_synthetic")),
          "Dataset average"),
        metric("Average Clean Cooking Access",
          formatPercent(average("clean_cooking_access_pct_synthetic")),
          "Dataset average")
      ),

      h("div", { className: "panel" },
        h("h3", null, "State Indicator Records"),
        h("p", null, "Select any row to open its full state profile."),
        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "State"),
                h("th", null, "Electricity Access"),
                h("th", null, "Grid Reliability"),
                h("th", null, "Clean Cooking"),
                h("th", null, "Mini-grid Sites"),
                h("th", null, "Solar Facility Projects")
              )
            ),
            h("tbody", null,
              indicators.map(function (item, index) {
                const stateName = getIndicatorStateName(item);

                return h("tr", {
                  key: item.state_id || index,
                  onClick: function () {
                    openStateProfile(stateName);
                  },
                  style: { cursor: "pointer" },
                  title: "Open " + stateName + " profile"
                },
                  h("td", null, stateName),
                  h("td", null, formatPercent(item.electricity_access_pct_synthetic)),
                  h("td", null, formatPercent(item.grid_supply_reliability_pct_synthetic)),
                  h("td", null, formatPercent(item.clean_cooking_access_pct_synthetic)),
                  h("td", null, formatNumber(item.mini_grid_sites_synthetic)),
                  h("td", null, formatNumber(item.solar_public_facility_projects_synthetic))
                );
              })
            )
          )
        )
      )
    );
  }

  // STATE DETAILS PAGE
  function renderStateDetails() {
    const selected = selectedIndicator;

    const stateProjects = projects.filter(function (project) {
      return getProjectState(project).toLowerCase() === selectedState.toLowerCase();
    });

    function percentageMetric(label, field) {
      const value = selected ? numericValue(selected[field]) : null;

      return h("div", {
        className: "metric-card",
        key: field
      },
        h("p", { className: "metric-label" }, label),
        h("h2", { className: "metric-value" },
          value === null ? "—" : formatPercent(value)),
        h("p", { className: "metric-description" },
          "Dataset average: " + formatPercent(average(field)))
      );
    }

    return h("div", { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "State Energy Profile"),
        h("p", null, "Explore energy indicators and project records for an individual state.")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Select a Nigerian State"),
        stateSelect(selectedState, setSelectedState, "State")
      ),

      selected
        ? h("div", null,
            h("div", { className: "section-heading" },
              h("h2", null, selectedState),
              h("p", null,
                "Reporting year: " + (selected.reporting_year || "Not specified") +
                " | Data status: " + (selected.data_status || "Not specified"))
            ),

            h("div", { className: "panel" },
              h("h3", null, "Export State Profile"),
              h("p", null, "Download this state's indicators and project records."),
              h("button", {
                type: "button",
                onClick: exportStateProfile
              }, "Download State Profile CSV")
            ),

            h("div", { className: "metrics-grid" },
              percentageMetric("Electricity Access", "electricity_access_pct_synthetic"),
              percentageMetric("Grid Supply Reliability", "grid_supply_reliability_pct_synthetic"),
              percentageMetric("Clean Cooking Access", "clean_cooking_access_pct_synthetic"),
              metric("Mini-grid Sites", formatNumber(selected.mini_grid_sites_synthetic), "Recorded demonstration sites"),
              metric("Solar Public-Facility Projects", formatNumber(selected.solar_public_facility_projects_synthetic), "Recorded demonstration projects"),
              metric("Illustrative Average Tariff", formatCurrency(selected.illustrative_average_tariff_ngn_kwh), "NGN per kWh in the dataset"),
              metric("Energy Projects", countProjectsForState(selectedState), "Linked demonstration project records")
            ),

            h("div", { className: "charts-grid" },
              chartCard("State Indicators vs Dataset Averages", "selectedStateChart")
            ),

            h("div", { className: "panel" },
              h("h3", null, "Projects in " + selectedState),
              h("p", null, stateProjects.length + " matching project records"),

              h("div", { className: "table-wrapper" },
                h("table", null,
                  h("thead", null,
                    h("tr", null,
                      h("th", null, "Project"),
                      h("th", null, "Type"),
                      h("th", null, "Status"),
                      h("th", null, "Capacity (kW)"),
                      h("th", null, "Beneficiaries")
                    )
                  ),
                  h("tbody", null,
                    stateProjects.map(function (project, index) {
                      return h("tr", {
                        key: project.project_id || index
                      },
                        h("td", null, project.project_name || "—"),
                        h("td", null, project.project_type || "—"),
                        h("td", null, project.status || "—"),
                        h("td", null, formatNumber(project.capacity_kw)),
                        h("td", null, formatNumber(project.beneficiaries_estimate))
                      );
                    })
                  )
                )
              ),

              stateProjects.length === 0
                ? h("p", null, "No project records are currently linked to this state.")
                : null
            )
          )
        : h("div", { className: "panel" },
            h("p", null, "No indicator record found for this state.")
          )
    );
  }

  // STATE COMPARISON PAGE
  function renderStateComparison() {
    function comparisonColumn(stateName, indicator) {
      const stateProjectCount = countProjectsForState(stateName);

      return h("div", {
        className: "panel",
        key: stateName
      },
        h("h3", null, stateName),
        h("p", null, "Reporting year: " + (indicator.reporting_year || "Not specified")),
        h("p", null, "Data status: " + (indicator.data_status || "Not specified")),

        comparisonMetrics.map(function (item) {
          return h("div", {
            className: "comparison-metric",
            key: item.field
          },
            h("p", { className: "metric-label" }, item.label),
            h("h3", null, item.format(indicator[item.field]))
          );
        }),

        h("div", { className: "comparison-metric" },
          h("p", { className: "metric-label" }, "Energy Projects"),
          h("h3", null, formatNumber(stateProjectCount))
        ),

        h("button", {
          type: "button",
          onClick: function () {
            openStateProfile(stateName);
          }
        }, "Open State Profile")
      );
    }

    function comparisonDifference(item) {
      const valueA = numericValue(comparisonIndicatorA[item.field]);
      const valueB = numericValue(comparisonIndicatorB[item.field]);

      if (valueA === null || valueB === null) {
        return h("tr", { key: item.field },
          h("td", null, item.label),
          h("td", null, "—"),
          h("td", null, "Not available")
        );
      }

      const difference = Math.abs(valueA - valueB);
      const winner = valueA === valueB
        ? "Equal"
        : item.higherIsBetter
          ? (valueA > valueB ? compareStateA : compareStateB)
          : (valueA < valueB ? compareStateA : compareStateB);

      const differenceText = item.field === "illustrative_average_tariff_ngn_kwh"
        ? formatCurrency(difference)
        : item.field.includes("_pct_")
          ? formatPercent(difference)
          : formatNumber(difference);

      return h("tr", { key: item.field },
        h("td", null, item.label),
        h("td", null, differenceText),
        h("td", null, winner === "Equal" ? "Equal values" : winner + " leads")
      );
    }

    function comparisonInsight(item) {
      const valueA = numericValue(comparisonIndicatorA[item.field]);
      const valueB = numericValue(comparisonIndicatorB[item.field]);

      if (valueA === null || valueB === null) {
        return "Insufficient data to compare " + item.label.toLowerCase() + ".";
      }

      if (valueA === valueB) {
        return "Both states have equal " + item.label.toLowerCase() + ".";
      }

      const winner = item.higherIsBetter
        ? (valueA > valueB ? compareStateA : compareStateB)
        : (valueA < valueB ? compareStateA : compareStateB);

      const difference = Math.abs(valueA - valueB);
      const formattedDifference = item.field.includes("_pct_")
        ? formatPercent(difference)
        : item.field === "illustrative_average_tariff_ngn_kwh"
          ? formatCurrency(difference)
          : formatNumber(difference);

      const interpretation = item.higherIsBetter ? "has the higher" : "has the lower";

      return winner + " " + interpretation + " " +
        item.label.toLowerCase() + " by " + formattedDifference + ".";
    }

    return h("div", { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "Compare Nigerian States"),
        h("p", null, "Compare energy access, reliability, infrastructure, tariffs and project activity.")
      ),

      h("div", { className: "content-grid" },
        h("div", { className: "panel" },
          stateSelect(compareStateA, setCompareStateA, "First State")
        ),
        h("div", { className: "panel" },
          stateSelect(compareStateB, setCompareStateB, "Second State")
        )
      ),

      compareStateA === compareStateB
        ? h("div", { className: "error-message" }, "Choose two different states to compare.")
        : null,

      comparisonIndicatorA && comparisonIndicatorB && compareStateA !== compareStateB
        ? h("div", null,
            h("div", { className: "panel" },
              h("h3", null, "Export Comparison"),
              h("p", null, "Download the comparison between " + compareStateA + " and " + compareStateB + "."),
              h("button", {
                type: "button",
                onClick: exportComparison
              }, "Download Comparison CSV")
            ),

            h("div", { className: "charts-grid" },
              chartCard("Energy Indicator Comparison", "comparisonChart")
            ),

            h("div", { className: "content-grid" },
              comparisonColumn(compareStateA, comparisonIndicatorA),
              comparisonColumn(compareStateB, comparisonIndicatorB)
            ),

            h("div", { className: "panel" },
              h("h3", null, "Indicator Differences"),
              h("div", { className: "table-wrapper" },
                h("table", null,
                  h("thead", null,
                    h("tr", null,
                      h("th", null, "Indicator"),
                      h("th", null, "Absolute Difference"),
                      h("th", null, "Comparison")
                    )
                  ),
                  h("tbody", null, comparisonMetrics.map(comparisonDifference))
                )
              )
            ),

            h("div", { className: "panel" },
              h("h3", null, "Automated Comparison Insights"),
              comparisonMetrics.map(function (item) {
                return h("p", { key: item.field }, comparisonInsight(item));
              }),

              h("p", null,
                compareStateA + " has " + countProjectsForState(compareStateA) +
                " project records, while " + compareStateB + " has " +
                countProjectsForState(compareStateB) + "."
              ),

              h("p", { className: "metric-description" },
                "These comparisons describe the supplied dataset only. A lower illustrative tariff is not necessarily evidence of better service or affordability."
              )
            )
          )
        : null,

      !comparisonIndicatorA || !comparisonIndicatorB
        ? h("div", { className: "panel" },
            h("p", null, "Comparison data will appear when indicator records are available for both selected states.")
          )
        : null
    );
  }

  // ENERGY PROJECTS INTELLIGENCE
  function renderProjects() {
    return h("div", { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "Energy Projects Intelligence"),
        h("p", null, "Explore, filter and analyse the demonstration energy project records.")
      ),

      h("div", { className: "metrics-grid" },
        metric("Matching Projects", formatNumber(filteredProjects.length), "Records matching current filters"),
        metric("Total Project Capacity", formatNumber(filteredCapacity) + " kW", "Sum of available capacity values"),
        metric("Estimated Beneficiaries", formatNumber(filteredBeneficiaries), "Sum of available beneficiary estimates"),
        metric("All Project Records", formatNumber(projects.length), "Total records in the dataset")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Project Filters"),

        h("div", { className: "content-grid" },
          filterSelect("Filter by state", projectStateFilter, setProjectStateFilter,
            states.map(getStateName).filter(Boolean).sort()),
          filterSelect("Filter by project type", projectTypeFilter, setProjectTypeFilter, projectTypes),
          filterSelect("Filter by status", projectStatusFilter, setProjectStatusFilter, projectStatuses)
        ),

        h("div", { className: "form-group" },
          h("label", null, "Sort projects"),
          h("select", {
            value: projectSort,
            onChange: function (event) {
              setProjectSort(event.target.value);
            }
          },
            h("option", { value: "name" }, "Project name"),
            h("option", { value: "state" }, "State"),
            h("option", { value: "status" }, "Status"),
            h("option", { value: "capacity" }, "Highest capacity first"),
            h("option", { value: "beneficiaries" }, "Highest beneficiaries first")
          )
        ),

        h("div", { className: "form-group" },
          h("label", null, "Search projects"),
          h("input", {
            type: "search",
            placeholder: "Search project, state, type or status...",
            value: search,
            onChange: function (event) {
              setSearch(event.target.value);
            }
          })
        ),

        h("button", {
          type: "button",
          onClick: function () {
            setSearch("");
            setProjectStateFilter("All");
            setProjectTypeFilter("All");
            setProjectStatusFilter("All");
            setProjectSort("name");
          }
        }, "Clear All Filters"),

        h("button", {
          type: "button",
          onClick: exportProjects
        }, "Download Filtered Projects CSV")
      ),

      h("div", { className: "charts-grid" },
        chartCard("Projects by Type", "projectChart"),
        chartCard("Projects by Status", "projectStatusChart"),
        chartCard("Project Capacity by State (Top 15)", "projectCapacityChart")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Project Records"),
        h("p", null, "Select a state name to open its energy profile."),

        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Project"),
                h("th", null, "State"),
                h("th", null, "Type"),
                h("th", null, "Status"),
                h("th", null, "Capacity (kW)"),
                h("th", null, "Beneficiaries")
              )
            ),
            h("tbody", null,
              filteredProjects.map(function (project, index) {
                const stateName = getProjectState(project);

                return h("tr", {
                  key: project.project_id || index
                },
                  h("td", null, project.project_name || "—"),
                  h("td", null,
                    stateName !== "Unknown"
                      ? h("button", {
                          type: "button",
                          className: "table-link",
                          onClick: function () {
                            openStateProfile(stateName);
                          }
                        }, stateName)
                      : "Unknown"),
                  h("td", null, project.project_type || "—"),
                  h("td", null, project.status || "—"),
                  h("td", null, formatNumber(project.capacity_kw)),
                  h("td", null, formatNumber(project.beneficiaries_estimate))
                );
              })
            )
          )
        ),

        filteredProjects.length === 0
          ? h("p", null, "No matching projects found.")
          : null
      )
    );
  }

  // DATA QUALITY AND COVERAGE ANALYSIS
  function analyseDataQuality() {
    const indicatorFields = [
      {
        field: "electricity_access_pct_synthetic",
        label: "Electricity Access",
        type: "percentage"
      },
      {
        field: "grid_supply_reliability_pct_synthetic",
        label: "Grid Reliability",
        type: "percentage"
      },
      {
        field: "clean_cooking_access_pct_synthetic",
        label: "Clean Cooking Access",
        type: "percentage"
      },
      {
        field: "mini_grid_sites_synthetic",
        label: "Mini-grid Sites",
        type: "number"
      },
      {
        field: "solar_public_facility_projects_synthetic",
        label: "Solar Public-Facility Projects",
        type: "number"
      },
      {
        field: "illustrative_average_tariff_ngn_kwh",
        label: "Illustrative Average Tariff",
        type: "number"
      }
    ];

    const projectFields = [
      "project_name",
      "project_type",
      "status",
      "capacity_kw",
      "beneficiaries_estimate"
    ];

    const stateNames = states
      .map(getStateName)
      .filter(Boolean);

    const normalizedStateNames = Array.from(new Set(
      stateNames.map(function (name) {
        return name.toLowerCase();
      })
    ));

    const indicatorStateSet = new Set();
    const projectStateSet = new Set();
    const reportingYearCounts = {};

    const indicatorCoverage = indicatorFields.map(function (field) {
      return {
        field: field.field,
        label: field.label,
        expected: indicators.length,
        valid: 0,
        missing: 0,
        invalid: 0
      };
    });

    let missingValues = 0;
    let invalidValues = 0;
    let completeRecords = 0;
    let totalChecks = 0;
    let passedChecks = 0;

    const duplicateGroups = {};
    const issues = [];

    function isMissing(value) {
      return value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "");
    }

    function validateIndicatorValue(field, value) {
      if (isMissing(value)) {
        return { valid: false, missing: true };
      }

      const number = Number(value);

      if (!Number.isFinite(number)) {
        return { valid: false, missing: false };
      }

      if (
        field.type === "percentage" &&
        (number < 0 || number > 100)
      ) {
        return { valid: false, missing: false };
      }

      if (field.type === "number" && number < 0) {
        return { valid: false, missing: false };
      }

      return { valid: true, missing: false };
    }

    indicators.forEach(function (item) {
      const stateName = getIndicatorStateName(item);
      const year = isMissing(item.reporting_year)
        ? "Unknown"
        : String(item.reporting_year).trim();

      const recordIssues = [];

      const normalizedState = stateName.toLowerCase();

      if (stateName !== "Unknown") {
        indicatorStateSet.add(normalizedState);
      }

      const duplicateKey = normalizedState + "|" + year;

      duplicateGroups[duplicateKey] =
        (duplicateGroups[duplicateKey] || 0) + 1;

      reportingYearCounts[year] =
        (reportingYearCounts[year] || 0) + 1;

      let validFields = 0;

      indicatorFields.forEach(function (field, index) {
        const result = validateIndicatorValue(field, item[field.field]);
        const coverage = indicatorCoverage[index];

        totalChecks++;

        if (result.valid) {
          coverage.valid++;
          validFields++;
          passedChecks++;
        } else if (result.missing) {
          coverage.missing++;
          missingValues++;
          recordIssues.push("Missing " + field.label);
        } else {
          coverage.invalid++;
          invalidValues++;
          recordIssues.push("Invalid " + field.label);
        }
      });

      if (validFields === indicatorFields.length) {
        completeRecords++;
      }

      if (recordIssues.length) {
        issues.push({
          type: "Indicator",
          record: stateName + " (" + year + ")",
          issues: recordIssues.join("; ")
        });
      }
    });

    const duplicateCount = Object.keys(duplicateGroups)
      .filter(function (key) {
        return duplicateGroups[key] > 1;
      }).length;

    Object.keys(duplicateGroups).forEach(function (key) {
      totalChecks++;

      if (duplicateGroups[key] === 1) {
        passedChecks++;
      } else {
        issues.push({
          type: "Duplicate",
          record: key.replace("|", " — "),
          issues: duplicateGroups[key] +
            " records share the same state and reporting year."
        });
      }
    });

    projects.forEach(function (project) {
      const recordIssues = [];
      const projectName = project.project_name || "Unnamed project";
      const stateName = getProjectState(project);

      if (stateName !== "Unknown") {
        projectStateSet.add(stateName.toLowerCase());
      }

      projectFields.forEach(function (field) {
        const value = project[field];
        let valid = !isMissing(value);

        if (
          valid &&
          (field === "capacity_kw" ||
            field === "beneficiaries_estimate")
        ) {
          const number = Number(value);
          valid = Number.isFinite(number) && number >= 0;
        }

        totalChecks++;

        if (valid) {
          passedChecks++;
        } else if (isMissing(value)) {
          missingValues++;
          recordIssues.push("Missing " + field);
        } else {
          invalidValues++;
          recordIssues.push("Invalid " + field);
        }
      });

      if (recordIssues.length) {
        issues.push({
          type: "Project",
          record: projectName,
          issues: recordIssues.join("; ")
        });
      }
    });

    const totalRecords = indicators.length + projects.length;

    const qualityScore = totalChecks === 0
      ? 0
      : Math.round((passedChecks / totalChecks) * 100);

    const stateCoverage = stateNames.filter(function (name) {
      return indicatorStateSet.has(name.toLowerCase());
    });

    const missingIndicatorStates = stateNames.filter(function (name) {
      return !indicatorStateSet.has(name.toLowerCase());
    });

    const coveredProjectStates = stateNames.filter(function (name) {
      return projectStateSet.has(name.toLowerCase());
    });

    const missingProjectStates = stateNames.filter(function (name) {
      return !projectStateSet.has(name.toLowerCase());
    });

    const stateCompleteness = stateNames.map(function (stateName) {
      const matchingRecords = indicators.filter(function (item) {
        return getIndicatorStateName(item).toLowerCase() ===
          stateName.toLowerCase();
      });

      if (!matchingRecords.length) {
        return {
          state: stateName,
          reportingYear: "No record",
          validFields: 0,
          totalFields: indicatorFields.length,
          completeness: 0,
          missingFields: indicatorFields.map(function (field) {
            return field.label;
          }).join(", "),
          status: "No data"
        };
      }

      const record = matchingRecords[0];
      let validFields = 0;
      const missingFields = [];

      indicatorFields.forEach(function (field) {
        const result = validateIndicatorValue(field, record[field.field]);

        if (result.valid) {
          validFields++;
        } else {
          missingFields.push(field.label);
        }
      });

      return {
        state: stateName,
        reportingYear: record.reporting_year || "Unknown",
        validFields: validFields,
        totalFields: indicatorFields.length,
        completeness: Math.round(
          (validFields / indicatorFields.length) * 100
        ),
        missingFields: missingFields.length
          ? missingFields.join(", ")
          : "None",
        status: validFields === indicatorFields.length
          ? "Complete"
          : "Incomplete"
      };
    });

    const years = Object.keys(reportingYearCounts)
      .sort(function (a, b) {
        if (a === "Unknown") return 1;
        if (b === "Unknown") return -1;
        return String(a).localeCompare(String(b), undefined, {
          numeric: true
        });
      });

    return {
      indicatorCount: indicators.length,
      projectCount: projects.length,
      totalRecords: totalRecords,      missingValues: missingValues,
      invalidValues: invalidValues,
      duplicateCount: duplicateCount,
      completeRecords: completeRecords,
      qualityScore: qualityScore,
      totalChecks: totalChecks,
      passedChecks: passedChecks,
      issues: issues,
      indicatorFields: indicatorFields,
      indicatorCoverage: indicatorCoverage,
      stateCoverage: stateCoverage,
      missingIndicatorStates: missingIndicatorStates,
      coveredProjectStates: coveredProjectStates,
      missingProjectStates: missingProjectStates,
      stateCompleteness: stateCompleteness,
      reportingYearCounts: reportingYearCounts,
      reportingYears: years,
      expectedStateCount: stateNames.length,
      indicatorStateCount: stateCoverage.length,
      projectStateCount: coveredProjectStates.length
    };
  }

  function renderDataQuality() {
    const quality = analyseDataQuality();

    const qualityStatus = quality.totalChecks === 0
      ? "No data"
      : quality.qualityScore >= 90
        ? "Good"
        : quality.qualityScore >= 70
          ? "Needs Review"
          : "Poor";

    const stateCoveragePercent = quality.expectedStateCount
      ? Math.round(
          quality.indicatorStateCount /
          quality.expectedStateCount * 100
        )
      : 0;

    const projectCoveragePercent = quality.expectedStateCount
      ? Math.round(
          quality.projectStateCount /
          quality.expectedStateCount * 100
        )
      : 0;
const completenessTotals = quality.stateCompleteness.reduce(
  function (totals, item) {
    totals.valid += item.validFields;
    totals.expected += item.totalFields;
    return totals;
  },
  { valid: 0, expected: 0 }
);

const overallCompleteness = completenessTotals.expected
  ? Math.round(
      completenessTotals.valid /
      completenessTotals.expected * 100
    )
  : 0;
    function coverageBar(label, valid, expected, percentage) {
      return h("div", {
        className: "coverage-item",
        key: label,
        style: {
          marginBottom: "18px"
        }
      },
        h("div", {
          style: {
            display: "flex",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "7px"
          }
        },
          h("strong", null, label),
          h("span", null,
            valid + " / " + expected + " (" + percentage + "%)")
        ),
        h("div", {
          style: {
            height: "9px",
            background: "#e5e7eb",
            borderRadius: "20px",
            overflow: "hidden"
          }
        },
          h("div", {
            style: {
              height: "100%",
              width: percentage + "%",
              background: percentage >= 90
                ? "#187653"
                : percentage >= 60
                  ? "#d99524"
                  : "#dc2626",
              borderRadius: "20px"
            }
          })
        )
      );
    }

    const reportingYearRows = quality.reportingYears.map(function (year) {
      return h("tr", { key: year },
        h("td", null, year === "Unknown" ? "Unknown year" : year),
        h("td", null, formatNumber(quality.reportingYearCounts[year])),
        h("td", null,
          year === "Unknown" ? "Reporting year missing" : "Available")
      );
    });

    const indicatorCoverageRows = quality.indicatorCoverage.map(function (item) {
      const percentage = item.expected
        ? Math.round(item.valid / item.expected * 100)
        : 0;

      return h("tr", { key: item.field },
        h("td", null, item.label),
        h("td", null, formatNumber(item.expected)),
        h("td", null, formatNumber(item.valid)),
        h("td", null, formatNumber(item.missing)),
        h("td", null, formatNumber(item.invalid)),
        h("td", null, percentage + "%")
      );
    });

    const stateRows = quality.stateCompleteness.map(function (item) {
      return h("tr", { key: item.state },
        h("td", null, item.state),
        h("td", null, item.reportingYear),
        h("td", null,
          item.validFields + " / " + item.totalFields),
        h("td", null, item.completeness + "%"),
        h("td", null, item.missingFields),
        h("td", null, item.status)
      );
    });

    const issueRows = quality.issues.length
      ? quality.issues.map(function (issue, index) {
          return h("tr", { key: index },
            h("td", null, issue.type),
            h("td", null, issue.record),
            h("td", null, issue.issues)
          );
        })
      : [
          h("tr", { key: "no-issues" },
            h("td", { colSpan: 3 }, "No validation issues found.")
          )
        ];

    return h("div", { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "Data Quality & Coverage"),
        h("p", null,
          "Monitor data completeness, geographic coverage, reporting years and validation results."
        )
      ),

      h("div", { className: "metrics-grid" },
        metric("Data Quality Score",
          quality.totalChecks ? quality.qualityScore + "%" : "—",
          qualityStatus + " — validated field checks"),
        metric("Indicator State Coverage",
          quality.indicatorStateCount + " / " + quality.expectedStateCount,
          stateCoveragePercent + "% of states represented"),
        metric("Project State Coverage",
          quality.projectStateCount + " / " + quality.expectedStateCount,
          projectCoveragePercent + "% of states represented"),
        metric("Complete Indicator Records",
          formatNumber(quality.completeRecords),
          "All six indicator fields valid"),
        metric("Missing Values",
          formatNumber(quality.missingValues),
          "Required fields without values"),
        metric("Invalid Values",
          formatNumber(quality.invalidValues),
          "Invalid or out-of-range values"),
        metric("Duplicate State/Year Groups",
          formatNumber(quality.duplicateCount),
          "Repeated state and reporting-year combinations"),
        metric("Reporting Years",
          formatNumber(quality.reportingYears.filter(function (year) {
            return year !== "Unknown";
          }).length),
          "Distinct years represented")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Geographic Coverage"),
        h("p", null,
          "Coverage is measured against the states returned by the database. Missing states are not treated as having zero energy access."
        ),

        h("h4", null, "Indicator Coverage"),
        coverageBar(
          "States with indicator records",
          quality.indicatorStateCount,
          quality.expectedStateCount,
          stateCoveragePercent
        ),

        quality.missingIndicatorStates.length
          ? h("p", null,
              h("strong", null, "States without indicator records: "),
              quality.missingIndicatorStates.join(", ")
            )
          : h("p", null, "All listed states have indicator records."),

        h("div", { className: "divider" }),

        h("h4", null, "Energy Project Coverage"),
        coverageBar(
          "States with project records",
          quality.projectStateCount,
          quality.expectedStateCount,
          projectCoveragePercent
        ),

        quality.missingProjectStates.length
          ? h("p", null,
              h("strong", null, "States without project records: "),
              quality.missingProjectStates.join(", ")
            )
          : h("p", null, "All listed states have project records.")
      ),

      h("div", { className: "panel" },
   h("div", { className: "kpi-grid" },
  h("div", { className: "kpi-card" },
    h("h3", null, "Overall Data Completeness"),
    h("div", { className: "kpi-value" },
      overallCompleteness + "%"
    ),
    h("p", { className: "metric-description" },
      "Percentage of required indicator fields passing validation."
    )
  )
),     h("h3", null, "Indicator Completeness"),
        h("p", null,
          "Each indicator is checked for missing values, numeric validity and acceptable ranges."
        ),

        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Indicator"),
                h("th", null, "Expected"),
                h("th", null, "Valid"),
                h("th", null, "Missing"),
                h("th", null, "Invalid"),
                h("th", null, "Completeness")
              )
            ),
            h("tbody", null, indicatorCoverageRows)
          )
        )
      ),

      h("div", { className: "panel" },
        h("h3", null, "State-by-State Data Completeness"),
        h("p", null,
          "Completeness is calculated from the six required indicator fields in each state's first returned indicator record. States without a record are explicitly marked No data."
        ),

        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "State"),
                h("th", null, "Reporting Year"),
                h("th", null, "Valid Fields"),
                h("th", null, "Completeness"),
                h("th", null, "Missing or Invalid Indicators"),
                h("th", null, "Status")
              )
            ),
            h("tbody", null, stateRows)
          )
        ),

        h("button", {
          type: "button",
          onClick: function () {
            downloadCSV(
              "NEIP_State_Completeness_Report.csv",
              quality.stateCompleteness.map(function (item) {
                return {
                  State: item.state,
                  Reporting_Year: item.reportingYear,
                  Valid_Fields: item.validFields,
                  Total_Fields: item.totalFields,
                  Completeness_Percent: item.completeness,
                  Missing_Or_Invalid_Indicators: item.missingFields,
                  Status: item.status
                };
              })
            );
          }
        }, "Export State Completeness CSV")
      ),

      h("div", { className: "panel" },
        h("h3", null, "Reporting-Year Coverage"),
        h("p", null,
          "Shows the number of indicator records associated with each reporting year."
        ),

        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Reporting Year"),
                h("th", null, "Indicator Records"),
                h("th", null, "Status")
              )
            ),
            h("tbody", null,
              reportingYearRows.length
                ? reportingYearRows
                : [
                    h("tr", { key: "no-years" },
                      h("td", { colSpan: 3 }, "No reporting-year records available.")
                    )
                  ]
            )
          )
        )
      ),

      h("div", { className: "panel" },
        h("h3", null, "Data Quality Validation Results"),
        h("p", null,
          "Total records checked: " + formatNumber(quality.totalRecords)
        ),
        h("p", null,
          "Indicator records checked: " + formatNumber(quality.indicatorCount)
        ),
        h("p", null,
          "Project records checked: " + formatNumber(quality.projectCount)
        ),
        h("p", null,
          "Validation checks passed: " + formatNumber(quality.passedChecks) +
          " of " + formatNumber(quality.totalChecks)
        ),
        h("p", null,
          quality.issues.length === 0
            ? "No validation issues were detected."
            : quality.issues.length +
              " records or duplicate groups require review."
        ),

        h("div", { className: "table-wrapper" },
          h("table", null,
            h("thead", null,
              h("tr", null,
                h("th", null, "Record Type"),
                h("th", null, "Record"),
                h("th", null, "Validation Issue")
              )
            ),
            h("tbody", null, issueRows)
          )
        ),

        h("button", {
          type: "button",
          onClick: function () {
            downloadCSV(
              "NEIP_Data_Quality_Report.csv",
              quality.issues.length
                ? quality.issues.map(function (issue) {
                    return {
                      Record_Type: issue.type,
                      Record: issue.record,
                      Validation_Issue: issue.issues
                    };
                  })
                : [{
                    Record_Type: "Validation",
                    Record: "All records",
                    Validation_Issue: "No issues detected"
                  }]
            );
          }
        }, "Export Data Quality Report CSV")
      ),

      h("div", { className: "panel" },
        h("h3", null, "How the Quality Score Works"),
        h("p", null,
          "The score is the percentage of validation checks passed. Each required indicator field and project field is checked individually. Duplicate state/year groups are also checked."
        ),
        h("p", null,
          "Missing fields, invalid values and duplicate state/year groups reduce the score. If no records are available, the score is not displayed."
        ),
        h("p", { className: "metric-description" },
          "This is a frontend validation assessment, not independent verification of source-data accuracy or authenticity. The current dataset is synthetic demonstration data."
        )
      )
    );
  } 

  // DATA MANAGEMENT PAGE
  function renderDataManagement() {
    return h("div", { className: "dashboard-content" },
      h("div", { className: "section-heading" },
        h("h2", null, "Data Management"),
        h("p", null, "Administrator access and dataset management.")
      ),

      h("div", { className: "panel admin-panel" },
        h("h3", null, "Administrator Login"),

        !adminToken
          ? h("form", { onSubmit: adminLogin },
              h("div", { className: "form-group" },
                h("label", { htmlFor: "adminEmail" }, "Email address"),
                h("input", {
                  id: "adminEmail",
                  type: "email",
                  value: adminEmail,
                  required: true,
                  onChange: function (event) {
                    setAdminEmail(event.target.value);
                  },
                  placeholder: "Enter administrator email"
                })
              ),

              h("div", { className: "form-group" },
                h("label", { htmlFor: "adminPassword" }, "Password"),
                h("input", {
                  id: "adminPassword",
                  type: "password",
                  value: adminPassword,
                  required: true,
                  onChange: function (event) {
                    setAdminPassword(event.target.value);
                  },
                  placeholder: "Enter password"                })
              ),

              h("button", {
                type: "submit",
                disabled: adminLoading
              }, adminLoading ? "Logging in..." : "Log In")
            )
          : h("div", { className: "admin-dashboard" },
              h("p", null, "Administrator session active."),
              h("p", null, "Email: " + adminEmail),

              h("button", {
                type: "button",
                onClick: checkAdminAccess,
                disabled: adminLoading
              }, adminLoading ? "Verifying..." : "Verify Admin Permissions"),

              h("button", {
                type: "button",
                onClick: adminLogout
              }, "Log Out")
            ),

        adminMessage
          ? h("p", { className: "admin-message" }, adminMessage)
          : null,

        adminCheckMessage
          ? h("p", { className: "admin-check-message" }, adminCheckMessage)          : null
      ),
      h("div", { className: "panel upload-history-panel" },
        h("h3", null, "Server Upload Audit Trail"),

        h("p", null,
          "Upload records retrieved from the NEIP backend."
        ),

        adminToken
          ? h("button", {
              type: "button",
              onClick: function () {
                loadUploadHistory();
              },
              disabled: uploadHistoryLoading
            },
            uploadHistoryLoading
              ? "Loading history..."
              : "Refresh Upload History"
            )
          : h("p", null,
              "Log in as an administrator to view upload records."
            ),

        uploadHistoryError
          ? h("p", { className: "admin-message" },              uploadHistoryError
            )
          : null,

        adminToken && uploadHistory.length
          ? h("div", { className: "table-wrapper" },
    h("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
        gap: "12px",
        marginBottom: "18px"
      }
    },
      h("div", { className: "stat-card" },
        h("h3", null, "Total Uploads"),
        h("strong", null, uploadHistory.length)
      ),
      h("div", { className: "stat-card" },
        h("h3", null, "Successful"),
        h("strong", null,
          uploadHistory.filter(function(item) {
            return String(item.status || "").toLowerCase() === "success";
          }).length
        )
      ),
      h("div", { className: "stat-card" },
        h("h3", null, "Failed"),
        h("strong", null,
          uploadHistory.filter(function(item) {
            return String(item.status || "").toLowerCase() === "failed";
          }).length
        )
      ),
      h("div", { className: "stat-card" },
        h("h3", null, "Success Rate"),
        h("strong", null,
          uploadHistory.length
            ? (
                uploadHistory.filter(function(item) {
                  return String(item.status || "").toLowerCase() === "success";
                }).length / uploadHistory.length * 100
              ).toFixed(1) + "%"
            : "0%"        )
      )
    ),h("table", null,
    
                  h("tr", null,
                    h("th", null, "File"),
                    h("th", null, "Administrator"),
                    h("th", null, "Upload Date"),h("th", null, "Total Rows"),
                    h("th", null, "Accepted Rows"),
                    h("th", null, "Rejected Rows"),
                    h("th", null, "Status")
                  )
                ),
h("tbody", null,
                  uploadHistory.map(function (item, index) {                    const date =
                      item.created_at ||
                      item.uploaded_at ||
                      item.createdAt;

                    return h("tr", {
                      key: item.id || index
                    },                      h("td", null,
                        item.file_name ||
                        item.filename ||
                        item.fileName || "—"
                      ),
                      h("td", null,
                        item.uploaded_by ||
                        item.admin_email ||
                        item.email || "—"
                      ),
                      h("td", null,
                        date
                          ? new Date(date).toLocaleString()
                          : "—"
                      ),
                      h("td", null,
  formatNumber(
    item.total_rows ??
    item.rows_received ??
    item.totalRows ??
    item.rowsReceived
  )
),
h("td", null,
  formatNumber(
    item.accepted_rows ??
    item.rows_inserted ??
    item.acceptedRows ??
    item.rows_processed
  )
),
h("td", null,
  formatNumber(
    item.rejected_rows ??
    item.rows_rejected ??
    item.rejectedRows
  )
),

                      h("td", null,
                        item.status || "Recorded"
                      )
                    );
                  })
                )
              )
            
          : adminToken && !uploadHistoryLoading && !uploadHistoryError
            ? h("p", null, "No server upload records found.")
            : null
      ),
      h("div", { className: "panel dataset-panel" },
        h("h3", null, "Dataset Upload"),
        adminToken
          ? h("form", { onSubmit: uploadDataset },
              h("p", null, "Upload the NEIP state indicator CSV dataset."),

              h("div", { className: "form-group" },
                h("label", { htmlFor: "datasetFile" }, "Select CSV file"),
                h("input", {
                  id: "datasetFile",
                  type: "file",
                  accept: ".csv,text/csv",
                  required: true,                  onChange: function (event) {
                    setUploadFile(event.target.files[0] || null);
                    setUploadMessage("");
                  }
                })
              ),

              uploadFile
                ? h("p", null, "Selected file: " + uploadFile.name)
                : null,
              h("button", {
                type: "submit",
                disabled: uploadLoading || !uploadFile
              }, uploadLoading ? "Uploading dataset..." : "Upload Dataset")
            )          : h("p", null, "Please log in as an administrator to upload datasets."),

        uploadMessage
          ? h("p", { className: "admin-message" }, uploadMessage)
          : null,

        h("p", null,
          "Uploads update matching state/year records. Unrelated records are preserved."),
        h("p", null, "Only synthetic demonstration data should be uploaded.")
      ),

      h("div", { className: "panel dataset-versions-panel" },
        h("h3", null, "Dataset Version History"),
        h("p", null,
          "Review archived dataset versions, source details, reporting periods, dataset IDs and submission notes. Records are stored in this browser."
        ),

        datasetVersions.length
          ? h("div", { className: "table-wrapper" },
              h("table", null,
                h("thead", null,
                  h("tr", null,
                    h("th", null, "Version"),
                    h("th", null, "File"),
                    h("th", null, "Source"),
                    h("th", null, "Reporting Period"),h("th", null, "Dataset ID"),
h("th", null, "Source Notes"),
                    h("th", null, "Upload Date"),
                 h("th", null, "Total Rows"),   h("th", null, "Accepted Rows"),
                    h("th", null, "Action")
                  )
                ),
                h("tbody", null,
                  datasetVersions.map(function (item, index) {
                    return h("tr", { key: item.versionId || index },
                      h("td", null, "v" + (datasetVersions.length - index)),
                      h("td", null, item.fileName || "—"),
                      h("td", null, item.sourceName || "—"),
                      h("td", null, item.reportingPeriod || "—"),h("td", null, item.datasetId || "—"),
h("td", null, item.sourceNotes || "—"),
                      h("td", null,
                        item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : "—"
                      ),
                      h("td", null, formatNumber(item.acceptedRows)),
                      h("td", null,
                        h("button", {
                          type: "button",
                          onClick: function () {
                            downloadDatasetVersion(item);
                          }
                        }, "Download CSV")
                      )
                    );
                  })
                )
              )            )
          : h("p", null, "No dataset versions have been archived yet.")
      )
    );
  }
                      
          

  // MAIN APPLICATION
  return h("div", { className: "app-container" },
    h("aside", { className: "sidebar" },
      h("div", { className: "brand" },
        h("h2", null, "NEIP"),
        h("p", null, "Nigeria Energy Intelligence")
      ),

      h("nav", { className: "sidebar-nav" },
        navigationItem("Overview", "▦"),
        navigationItem("State Analysis", "▤"),
        navigationItem("State Details", "📍"),
        navigationItem("State Comparison", "⇄"),
        navigationItem("Energy Projects", "⚡"),
        navigationItem("Data Quality & Coverage", "✓"),
        navigationItem("Data Management", "⚙")
      ),

      h("div", { className: "sidebar-footer" },
        h("p", null, "Nigeria Energy Intelligence Platform"),
        h("small", null, "Demonstration prototype")
      )
    ),

    h("main", { className: "main-content" },
      h("header", { className: "main-header" },
        h("div", null,
          h("h1", null, activeTab),
          h("p", null, "Nigeria Energy Intelligence Platform")
        ),
        h("span", { className: "status-badge" }, "Demonstration")
      ),

      h("div", { className: "welcome-banner" },
        h("h2", null, "Energy Intelligence Dashboard"),
        h("p", null,
          "Explore electricity access, grid reliability, clean cooking and energy projects across Nigeria.")
      ),

      h("div", { className: "data-disclaimer" },
  h("strong", null, "Data notice: "),
  "Demonstration dataset — synthetic data, not official statistics.",
  h("p", null, "Data source: Illustrative demonstration dataset"),
  h("p", null, "Reporting period: 2023–2026"),
  h("p", null, "Last updated: December 2026"),
  h("p", null, "Coverage: Nigeria — 36 states and the FCT")
),

      error
        ? h("div", { className: "error-message" }, error)
        : null,

      loading
        ? h("div", { className: "loading-message" }, "Loading dashboard data...")
        : activeTab === "Overview"
          ? renderOverview()
          : activeTab === "State Analysis"
            ? renderStateAnalysis()
            : activeTab === "State Details"
              ? renderStateDetails()
              : activeTab === "State Comparison"
                ? renderStateComparison()
                : activeTab === "Energy Projects"
                  ? renderProjects()
                  : activeTab === "Data Quality & Coverage"
                    ? renderDataQuality()
                    : renderDataManagement(),

      h("footer", { className: "main-footer" },
        "Nigeria Energy Intelligence Platform • Demonstration prototype")
    )
  );
}

// RENDER APPLICATION
const rootElement = document.getElementById("root");

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(h(App));
}
(function () {
  const GEO_URL = "https://datacatalogfiles.worldbank.org/ddh-published/0039368/1/DR0048905/ngaadmbndaadm1osgof.geojson";
  const COLS = ["state_id", "dataset_id", "reporting_year", "population_millions_synthetic",
    "electricity_access_pct_synthetic", "grid_supply_reliability_pct_synthetic",
    "clean_cooking_access_pct_synthetic", "mini_grid_sites_synthetic",
    "solar_public_facility_projects_synthetic", "illustrative_average_tariff_ngn_kwh", "data_status"];
  const data = { states: [], indicators: [], projects: [] };
  const realFetch = window.fetch.bind(window);
  let geo = null, map = null, layer = null;

  function el(tag, text, parent) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }
  const key = s => {
    const k = String(s || "").toLowerCase().replace(/\bstate\b/g, "").replace(/[^a-z]/g, "");
    if (k === "federalcapitalterritory" || k === "abuja") return "fct";
    return k === "nassarawa" ? "nasarawa" : k;
  };

  // ---- Latest reporting year ----
  const badge = el("div", "", document.body);
  badge.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:900;background:#187653;color:#fff;padding:6px 10px;border-radius:6px;font-size:12px;display:none";

  // ---- CSV validation ----
  function parse(text) {
    const rows = []; let row = [], cell = "", q = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') { cell += c; i++; }
        else q = false;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.filter(r => r.some(v => v.trim()));
  }

  function validate(text) {
    const table = parse(text);
    const head = (table[0] || []).map(v => v.trim());
    const missing = COLS.filter(c => !head.includes(c));
    const extra = head.filter(c => !COLS.includes(c));
    if (missing.length || extra.length || new Set(head).size !== head.length)
      return { fatal: "Wrong headers. Missing: " + (missing.join(", ") || "none") + ". Unexpected: " + (extra.join(", ") || "none") };
    if (table.length < 2 || table.length > 5001) return { fatal: "The file needs 1 to 5,000 data rows." };
    const ids = new Set(data.states.map(s => String(s.id)));
    const seen = new Set();
    const rows = table.slice(1).map((cells, i) => {
      const r = {}, errors = [];
      head.forEach((h, j) => r[h] = (cells[j] || "").trim());
      if (cells.length !== head.length) errors.push("wrong number of columns");
      ["state_id", "dataset_id", "reporting_year", "data_status"].forEach(c => { if (!r[c]) errors.push("empty " + c); });
      if (r.state_id && ids.size && !ids.has(r.state_id)) errors.push("unknown state_id");
      COLS.slice(2, 10).forEach(c => {
        if (!r[c]) return;
        const n = Number(r[c]);
        if (!Number.isFinite(n) || n < 0 || (c.includes("_pct_") && n > 100) ||
            (/year|mini_grid|solar/.test(c) && !Number.isInteger(n))) errors.push("invalid " + c);
      });
      const year = Number(r.reporting_year);
      if (r.reporting_year && (year < 2000 || year > new Date().getFullYear())) errors.push("year out of range");
      const k = r.state_id + "|" + year;
      if (seen.has(k)) errors.push("duplicate state and year");
      seen.add(k);
      return { line: i + 2, cells, errors };
    });
    return { head, rows };
  }

  // ---- Preview and confirmation window ----
  function review(result) {
    return new Promise(done => {
      const shade = el("div", undefined, document.body);
      shade.style.cssText = "position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.6);overflow:auto;padding:16px";
      const box = el("div", undefined, shade);
      box.style.cssText = "background:#fff;color:#111;padding:16px;border-radius:8px;max-width:800px;margin:auto";
      el("h3", "Dataset preview", box);
      const good = (result.rows || []).filter(r => !r.errors.length);
      const inputs = {};
      if (result.fatal) el("p", result.fatal, box);
      else {
        el("p", "Total rows: " + result.rows.length + " | Valid: " + good.length +
          " | Rejected: " + (result.rows.length - good.length), box);
        const wrap = el("div", undefined, box);
        wrap.style.overflowX = "auto";
        const table = el("table", undefined, wrap);
        const top = el("tr", undefined, table);
        ["row", "result"].concat(result.head).forEach(t => el("th", t, top));
        result.rows.slice(0, 10).forEach(r => {
          const tr = el("tr", undefined, table);
          [r.line, r.errors.length ? "Rejected" : "Valid"].concat(r.cells).forEach(v => el("td", v, tr));
        });
        result.rows.filter(r => r.errors.length).slice(0, 50)
          .forEach(r => el("p", "Row " + r.line + ": " + r.errors.join("; "), box));
        [["sourceName", "Source name (required)"], ["reportingPeriod", "Reporting period (required)"],
          ["sourceNotes", "Source notes"]].forEach(f => {
          const label = el("label", f[1], box);
          label.style.display = "block";
          inputs[f[0]] = el("input", undefined, label);
          inputs[f[0]].style.cssText = "display:block;width:100%;margin-bottom:8px";
        });
      }
      const note = el("p", "", box);      const close = value => { shade.remove(); done(value); };
      el("button", "Cancel", box).onclick = () => close(null);
      if (good.length) el("button", "Import " + good.length + " valid rows", box).onclick = () => {
        const meta = {};
        Object.keys(inputs).forEach(k => meta[k] = inputs[k].value.trim());
        if (!meta.sourceName || !meta.reportingPeriod) { note.textContent = "Enter the source name and reporting period."; return; }
        close({ good, meta });      };
    });  }

  // ---- Watch the app's requests ----
  window.fetch = async function (url, options) {
    const path = String(url);
    if (path.endsWith("/api/admin/upload") && options && options.body instanceof FormData) {
      const file = options.body.get("file");
      const result = validate(await file.text());
      const choice = await review(result);
      if (!choice) return new Response(JSON.stringify({ error: "Import cancelled." }), { status: 400 });
      const csv = [result.head].concat(choice.good.map(r => r.cells))
        .map(r => r.map(v => '"' + v.replace(/"/g, '""') + '"').join(",")).join("\r\n");window.NEIP_LAST_UPLOAD_VERSION = {
  versionId: Date.now().toString(),
  createdAt: new Date().toISOString(),
  fileName: file.name,
    sourceName: choice.meta.sourceName,
  reportingPeriod: choice.meta.reportingPeriod,
  sourceNotes: choice.meta.sourceNotes || "",
  datasetId: result.head.includes("dataset_id")
    ? (choice.good[0]?.cells[result.head.indexOf("dataset_id")] || "")
    : "",
  totalRows: result.rows.length,
  acceptedRows: choice.good.length,
  rejectedRows: result.rows.length - choice.good.length,
  csv: csv
};
      const body = new FormData();
      body.append("file", new Blob([csv], { type: "text/csv" }), file.name);
      Object.keys(choice.meta).forEach(k => body.append(k, choice.meta[k]));body.append("source_name", choice.meta.sourceName);
body.append("reporting_period", choice.meta.reportingPeriod);
body.append("source_notes", choice.meta.sourceNotes || "");
      return realFetch(url, Object.assign({}, options, { body }));
    }
    const response = await realFetch(url, options);
    const name = ["states", "indicators", "projects"].find(n => path.endsWith("/api/" + n));
    if (name && response.ok) {
      response.clone().json().then(json => {
        data[name] = json.data || json;
        const year = Math.max(0, ...data.indicators.map(i => Number(i.reporting_year) || 0));
        if (year) { badge.textContent = "Latest reporting year: " + year; badge.style.display = "block"; }
        draw();
      });
    }
    return response;
  };

  // ---- State boundaries on your existing map ----
  function draw() {
    if (!map || !geo) return;
    if (layer) layer.remove();
    const select = Array.from(document.querySelectorAll("select"))
      .find(s => s.value.endsWith("_synthetic"));
    const metric = select ? select.value : "electricity_access_pct_synthetic";
    const nameOf = f => {
      const values = Object.values(f.properties || {}).map(key);
      const state = data.states.find(s => values.includes(key(s.name)));
      return state ? state.name : "";
    };
    const find = n => data.indicators.find(i => i.states && key(i.states.name) === key(n));
    const pct = v => v === null || v === undefined ? "—" : Number(v).toFixed(1) + "%";
    layer = window.L.geoJSON(geo, {
      style: f => {
        const item = find(nameOf(f));
        const v = item && item[metric] !== null ? Number(item[metric]) : null;
        return { color: "#fff", weight: 1, fillOpacity: 0.6,
          fillColor: v === null ? "#64748b" : v < 40 ? "#dc2626" : v < 60 ? "#d97706" : "#16a34a" };
      },
      onEachFeature: (f, shape) => {
        const n = nameOf(f), item = find(n) || {}, box = el("div");
        [n || "Unknown", "Electricity: " + pct(item.electricity_access_pct_synthetic),
          "Grid reliability: " + pct(item.grid_supply_reliability_pct_synthetic),
          "Clean cooking: " + pct(item.clean_cooking_access_pct_synthetic),
          "Projects: " + data.projects.filter(p => p.states && key(p.states.name) === key(n)).length
        ].forEach(t => el("p", t, box));
        shape.bindPopup(box);
      }
    }).addTo(map);
    layer.bringToBack();
  }

    if (window.L) {
    let status = "Loading state boundaries…", note;
    const setStatus = text => { status = text; if (note) note.textContent = text; };

    window.L.Map.addInitHook(function () {
      if (this.getContainer().id !== "nigeriaMap") return;
      map = this; layer = null;
      const control = window.L.control({ position: "bottomleft" });
      control.onAdd = () => {
        const box = el("div");
        box.style.cssText = "background:#fff;color:#111;padding:6px 8px;border-radius:6px;font-size:11px";
        [["#dc2626", "Below 40%"], ["#d97706", "40–59.9%"],
          ["#16a34a", "60% and above"], ["#64748b", "No data"]].forEach(([color, text]) => {
          const row = el("div", undefined, box);
          el("span", "■ ", row).style.color = color;
          el("span", text, row);
        });
        note = el("div", status, box);
        return box;
      };
      control.addTo(this);
      setTimeout(draw, 0);
    });

    realFetch(GEO_URL)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(j => { geo = j; setStatus(""); draw(); })
      .catch(() => setStatus("Boundaries unavailable. Showing markers only."));
  }
  document.addEventListener("change", () => setTimeout(draw, 0));
})();
