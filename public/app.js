const connectButton = document.getElementById("connect-button");
const status = document.getElementById("status");

const companySection = document.getElementById("company-section");
const companyInfo = document.getElementById("company-info");

const directorySection = document.getElementById("directory-section");
const employeeList = document.getElementById("employee-list");

const employeeSection = document.getElementById("employee-section");
const individualInfo = document.getElementById("individual-info");
const employmentInfo = document.getElementById("employment-info");

// Converts missing/null API values into something readable for the user.
function displayValue(value) {
  return value === null || value === undefined || value === ""
    ? "Not provided"
    : value;
}

function formatName(person) {
  if (!person) return "Not provided";

  return [person.first_name, person.middle_name, person.last_name]
    .filter(Boolean)
    .join(" ") || "Not provided";
}

function formatAddress(address) {
  if (!address) return "Not provided";

  const parts = [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postal_code,
    address.country
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : "Not provided";
}

function formatEmails(emails) {
  if (!Array.isArray(emails) || emails.length === 0) {
    return "Not provided";
  }

  return emails
    .map((email) => email.data || email.email || email)
    .filter(Boolean)
    .join(", ") || "Not provided";
}

function formatPhones(phones) {
  if (!Array.isArray(phones) || phones.length === 0) {
    return "Not provided";
  }

  return phones
    .map((phone) => phone.data || phone.number || phone)
    .filter(Boolean)
    .join(", ") || "Not provided";
}


// -------------------------
// Finch Connect
// -------------------------

connectButton.addEventListener("click", async () => {
  try {
    status.textContent = "Starting Finch Connect...";
    connectButton.disabled = true;

    const response = await fetch("/api/connect-session", {
      method: "POST"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to create Connect session.");
    }

    window.location.href = data.connect_url;
  } catch (error) {
    console.error(error);

    status.textContent =
      "Unable to connect to Finch. Please try again.";

    connectButton.disabled = false;
  }
});


// -------------------------
// Company + Directory
// -------------------------

async function loadCompanyAndDirectory() {
  try {
    const [companyResponse, directoryResponse] = await Promise.all([
      fetch("/api/company"),
      fetch("/api/directory")
    ]);

    // No provider has been connected yet.
    if (
      companyResponse.status === 401 ||
      directoryResponse.status === 401
    ) {
      return;
    }

    if (!companyResponse.ok) {
      const error = await companyResponse.json();

      companyInfo.innerHTML = `
        <p>${displayValue(error.error)}</p>
      `;

      companySection.hidden = false;
    } else {
      const company = await companyResponse.json();

      const entityType =
        company.entity?.type || "Not provided";

      const entitySubtype =
        company.entity?.subtype || "Not provided";

      const departments =
        Array.isArray(company.departments) &&
        company.departments.length
          ? company.departments
              .map((department) => department.name)
              .filter(Boolean)
              .join(", ")
          : "Not provided";

      const locations =
        Array.isArray(company.locations) &&
        company.locations.length
          ? company.locations
              .map((location) => {
                return (
                  location.name ||
                  formatAddress(location)
                );
              })
              .filter(Boolean)
              .join("; ")
          : "Not provided";

      companyInfo.innerHTML = `
        <p>
          <strong>Legal Name:</strong>
          ${displayValue(company.legal_name)}
        </p>

        <p>
          <strong>EIN:</strong>
          ${displayValue(company.ein)}
        </p>

        <p>
          <strong>Entity Type:</strong>
          ${displayValue(entityType)}
        </p>

        <p>
          <strong>Entity Subtype:</strong>
          ${displayValue(entitySubtype)}
        </p>

        <p>
          <strong>Primary Email:</strong>
          ${displayValue(company.primary_email)}
        </p>

        <p>
          <strong>Primary Phone:</strong>
          ${displayValue(company.primary_phone_number)}
        </p>

        <p>
          <strong>Departments:</strong>
          ${displayValue(departments)}
        </p>

        <p>
          <strong>Locations:</strong>
          ${displayValue(locations)}
        </p>
      `;

      companySection.hidden = false;
    }


    // Directory can fail independently from Company.
    if (!directoryResponse.ok) {
      const error = await directoryResponse.json();

      employeeList.innerHTML = `
        <p>${displayValue(error.error)}</p>
      `;

      directorySection.hidden = false;
      return;
    }

    const directory = await directoryResponse.json();

    employeeList.innerHTML = "";

    directory.individuals.forEach((employee) => {
      const button = document.createElement("button");

      button.textContent = formatName(employee);
      button.dataset.employeeId = employee.id;

      button.addEventListener("click", () => {
        // Remove previous selection.
        document
          .querySelectorAll("#employee-list button")
          .forEach((employeeButton) => {
            employeeButton.classList.remove("selected");
          });

        button.classList.add("selected");

        loadEmployeeDetails(employee.id);
      });

      employeeList.appendChild(button);
    });

    directorySection.hidden = false;

    status.textContent = "Provider connected successfully.";
    connectButton.textContent = "Connect Another Provider";

  } catch (error) {
    console.error(error);

    status.textContent =
      "Unable to load company information.";
  }
}


// -------------------------
// Individual + Employment
// -------------------------

async function loadEmployeeDetails(individualId) {
  status.textContent = "Loading employee details...";

  employeeSection.hidden = false;

  individualInfo.innerHTML = "<p>Loading...</p>";
  employmentInfo.innerHTML = "<p>Loading...</p>";

  try {
    const [individualResponse, employmentResponse] =
      await Promise.all([
        fetch("/api/individual", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            individual_id: individualId
          })
        }),

        fetch("/api/employment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            individual_id: individualId
          })
        })
      ]);


    // -------------------------
    // Individual
    // -------------------------

    if (individualResponse.ok) {
      const individualData =
        await individualResponse.json();

      const individual =
        individualData.responses?.[0]?.body;

      individualInfo.innerHTML = `
        <p>
          <strong>Name:</strong>
          ${formatName(individual)}
        </p>

        <p>
          <strong>Date of Birth:</strong>
          ${displayValue(individual?.dob)}
        </p>

        <p>
          <strong>Gender:</strong>
          ${displayValue(individual?.gender)}
        </p>

        <p>
          <strong>Marital Status:</strong>
          ${displayValue(individual?.marital_status)}
        </p>

        <p>
          <strong>Email:</strong>
          ${formatEmails(individual?.emails)}
        </p>

        <p>
          <strong>Phone:</strong>
          ${formatPhones(individual?.phone_numbers)}
        </p>

        <p>
          <strong>Residence:</strong>
          ${formatAddress(individual?.residence)}
        </p>
      `;
    } else {
      const individualError =
        await individualResponse.json();

      individualInfo.innerHTML = `
        <p>
          ${displayValue(individualError.error)}
        </p>
      `;
    }


    // -------------------------
    // Employment
    // -------------------------

    if (employmentResponse.ok) {
      const employmentData =
        await employmentResponse.json();

      const employment =
        employmentData.responses?.[0]?.body;

      const department =
        employment?.department?.name ||
        employment?.department ||
        "Not provided";

      const manager =
        employment?.manager?.individual_id ||
        "Not provided";

      const employmentType =
        employment?.employment?.type;

      const employmentSubtype =
        employment?.employment?.subtype;

      let income = "Not provided";

      if (employment?.income) {
        const amount =
          employment.income.amount;

        const currency =
          employment.income.currency;

        const unit =
          employment.income.unit;

        income = [
          amount,
          currency,
          unit
        ]
          .filter(Boolean)
          .join(" ");
      }

      const location =
        employment?.location?.name ||
        formatAddress(employment?.location);

      employmentInfo.innerHTML = `
        <p>
          <strong>Job Title:</strong>
          ${displayValue(employment?.title)}
        </p>

        <p>
          <strong>Employment Status:</strong>
          ${displayValue(employment?.employment_status)}
        </p>

        <p>
          <strong>Employment Type:</strong>
          ${displayValue(employmentType)}
        </p>

        <p>
          <strong>Employment Subtype:</strong>
          ${displayValue(employmentSubtype)}
        </p>

        <p>
          <strong>Department:</strong>
          ${displayValue(department)}
        </p>

        <p>
          <strong>Manager ID:</strong>
          ${displayValue(manager)}
        </p>

        <p>
          <strong>Start Date:</strong>
          ${displayValue(employment?.start_date)}
        </p>

        <p>
          <strong>End Date:</strong>
          ${displayValue(employment?.end_date)}
        </p>

        <p>
          <strong>Income:</strong>
          ${displayValue(income)}
        </p>

        <p>
          <strong>Location:</strong>
          ${displayValue(location)}
        </p>
      `;
    } else {
      const employmentError =
        await employmentResponse.json();

      employmentInfo.innerHTML = `
        <p>
          ${displayValue(employmentError.error)}
        </p>
      `;
    }

    status.textContent = "";

  } catch (error) {
    console.error(error);

    status.textContent =
      "Unable to load employee details.";
  }
}


// Try loading existing connection data when the page opens.
loadCompanyAndDirectory();