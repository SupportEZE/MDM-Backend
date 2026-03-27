export const warrantyCard: any = ({ warrantyData }) => {
  return ` <head>
  <style>
    body {
      margin: 10mm;
      font-family: Arial, sans-serif;
    }

    /* Page break */
    .page-break {
      page-break-before: always;
      break-before:page;
    }

    /* Stamp watermark */
    .watermark {
      position: fixed;
      top: 40%;
      left: 20%;
      font-size: 50px;
      color: rgba(200,0,0,0.2);
      transform: rotate(-30deg);
      z-index: -1;
    }
  </style>
</head>
<body
    style="
      margin: 0;
      padding: 10px;
      font-family: Arial, Helvetica, sans-serif;
      color: #111;
    "
  >
    <div
      style="
        max-width: 900px;
        margin: 0 auto;
        background: #fff;
        padding: 18px;
        border-radius: 12px;
      "
    >
     <!-- Header -->
<div
  style="
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid #111;
    padding-bottom: 12px;
  "
>
  <!-- Left Section: Logo + Title -->
  <div style="display: flex; align-items: center; gap: 12px">
    <div style="width: 80px; height: 80px; border-radius: 8px; overflow: hidden;">
      <img
        src="https://res.cloudinary.com/dtzmzpi4v/image/upload/v1756542661/TIMEXBOND_page-0001-removebg-preview_dnvp2e.png"
        alt="Company Logo"
        style="width: 100%; height: 100%; object-fit: contain;"
      />
    </div>
    <div>
      <h1 style="margin: 0; font-size: 26px; letter-spacing: 0.5px; font-family: Arial, sans-serif;">
        Warranty Card
      </h1>
      <div style="font-size: 12px; color: #555; font-family: Arial, sans-serif;">
        ${warrantyData.company_name || "N/A"}
      </div>
    </div>
  </div>

  <!-- Right Section: Report & Date -->
  <div style="text-align: right; font-family: Arial, sans-serif;">
    <div style="font-size: 12px; color: #666">Report No.</div>
    <div style="font-weight: 700; font-size: 14px">${warrantyData.warranty_number}</div>
    <div style="margin-top: 6px; font-size: 12px; color: #666">Date of Issue</div>
    <div style="font-weight: 700; font-size: 14px">${warrantyData.warranty_date}</div>
  </div>
</div>

<!-- Address -->
<div
  style="
    margin-top: 16px;
    padding: 12px;
    background: #fafafa;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-family: Arial, sans-serif;
  "
>
  <div style="font-weight: 700; margin-bottom: 6px">Address</div>
  <div style="line-height: 1.6; font-size: 14px; color: #222;">
    <strong>Timexbond Industries PVT LTD</strong><br />
    401/402, Pratik Avenue,<br />
    Opp. Shiv Sagar Restaurant,<br />
    Vile Parle (East),<br />
    Mumbai, Maharashtra - 400057, India
  </div>
</div>


      <!-- Two Column: Installation & Converter Details -->
       <div style="display:flex; gap:20px; flex-wrap:wrap; margin-top:20px;">
      <!-- Installation Details -->
      <div style="flex:1 1 420px; border:1px solid #e5e7eb; border-radius:8px; overflow:hidden;">
        <div style="background:#111; color:#fff; padding:10px 12px; font-weight:700;">Installation Details</div>
        
          <div style="padding: 12px">
            <div
              style="
                display: grid;
                grid-template-columns: 160px 1fr;
                row-gap: 8px;
                column-gap: 12px;
                font-size: 13px;
              "
            >

              <div style="color: #666">Call Up No:</div>
              <div>${warrantyData.installation_details.call_up_no}</div>
              <div style="color: #666">Call Up Qty (SQM):</div>
              <div>${warrantyData.installation_details.call_up_qty}</div>
              <div style="color: #666">Call Up Date:</div>
              <div>${warrantyData.installation_details.call_up_date}</div>
              <div style="color: #666">PO No:</div>
              <div>${warrantyData.installation_details.po_no}</div>
              <div style="color: #666">Site/Outlet Id:</div>
              <div>${warrantyData.installation_details.site_outlet_id}</div>
              <div style="color: #666">Site/Outlet Name:</div>
              <div>${warrantyData.installation_details.site_outlet_name}</div>
              <div style="color: #666">Application Type:</div>
              <div>${warrantyData.installation_details.application_type}</div>
              <div style="color: #666">Address 1:</div>
              <div>${warrantyData.installation_details.address1}</div>
              <div style="color: #666">Address 2:</div>
              <div>${warrantyData.installation_details.address2}</div>
              <div style="color: #666">City:</div>
              <div>${warrantyData.installation_details.city}</div>
              <div style="color: #666">Postal Code:</div>
              <div>${warrantyData.installation_details.postal_code}</div>
              <div style="color: #666">State:</div>
              <div>${warrantyData.installation_details.state}</div>
              <div style="color: #666">Date of Installation:</div>
              <div>${warrantyData.installation_details.date_of_installation}</div>
            </div>
          </div>
        </div>

        <!-- Converter Details -->
              <div style="flex:1 1 420px; border:1px solid #e5e7eb; border-radius:8px; overflow:hidden;">
        <div style="background:#111; color:#fff; padding:10px 12px; font-weight:700;">Converter Details</div>
        
          <div style="padding: 12px">
            <div
              style="
                display: grid;
                grid-template-columns: 160px 1fr;
                row-gap: 8px;
                column-gap: 12px;
                font-size: 13px;
              "
            >
              <div style="color: #666">Firm Name:</div>
              <div>${warrantyData.converter_details.firm_name}</div>
              <div style="color: #666">Contact Name:</div>
              <div>${warrantyData.converter_details.contact_name}</div>
              <div style="color: #666">Address 1:</div>
              <div>${warrantyData.converter_details.address1}</div>
              <div style="color: #666">Address 2:</div>
              <div>${warrantyData.converter_details.address2}</div>
              <div style="color: #666">City:</div>
              <div>${warrantyData.converter_details.city}</div>
              <div style="color: #666">Postal Code:</div>
              <div>${warrantyData.converter_details.postal_code}</div>
              <div style="color: #666">State:</div>
              <div>${warrantyData.converter_details.state}</div>
            </div>
          </div>
        </div>
      
      </div>

      <!-- Product Details Table -->
      <div class="page-break"></div>
      <div
        style="
          margin-top: 20px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        "
      >
        <div
          style="
            background: #111;
            color: #fff;
            padding: 10px 12px;
            font-weight: 700;
          "
        >
          Product Details
        </div>
        <div style="padding: 0">
          <table
            style="width: 100%; border-collapse: collapse; font-size: 13px"
          >
            <thead>
              <tr>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Invoice No.
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Invoice Date
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Product Code
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Colour Code
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Length
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Width
                </th>
                <th
                  style="
                    text-align: left;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Batch No.
                </th>
                <th
                  style="
                    text-align: right;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Total Qty
                </th>
                <th
                  style="
                    text-align: right;
                    padding: 10px;
                    border-bottom: 1px solid #e5e7eb;
                  "
                >
                  Total Sqm.
                </th>
              </tr>
            </thead>
           <tbody>
  ${warrantyData.products
    .map(
      (product) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.invoice_no}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.invoice_date}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.product_code}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.color_code}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.length}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.width}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0">${product.batch_no}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; text-align: right">${product.total_qty}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; text-align: right">${product.total_sqm}</td>
    </tr>
  `
    )
    .join("")}
</tbody>

          </table>
         </div>
        
      </div>
     

     <!-- Attachments Table -->
<div style="margin-top:20px; display: flex; flex-wrap: wrap; gap: 20px;">
  ${Object.entries(warrantyData.attachments || {})
    .map(([label, url]) => {
      const ext = (url as string).split(".").pop()?.split("?")[0].toLowerCase();

      if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
        const formattedLabel = label
          .replace(/_/g, " ")
          .replace(
            /\w\S*/g,
            (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          );

        return `
          <div style="border:1px solid #E5E7EB; border-radius:8px; overflow:hidden; flex: 1 1 150px; max-width: 150px;">
            <div style="background:#111; color:#fff; padding:10px 12px; font-weight:700; text-align:center;">
              ${formattedLabel}
            </div>
            <div style="padding:12px;">
              <a href="${url}" target="_blank">
                <img 
                  src="${url}" 
                  alt="${formattedLabel}" 
                  width="150" 
                  height="80" 
                  style="object-fit: contain; display: block; margin: 0 auto;" 
                />
              </a>
            </div>
          </div>
        `;
      }
      return "";
    })
    .join("")}
</div>
<div style="position: fixed; right: 100px; bottom: 20px; z-index:1000;">
  <img 
    alt="stamp" 
    style="width:80px; height:80px; opacity:0.9;" 
    src="https://res.cloudinary.com/dtzmzpi4v/image/upload/v1756533238/1756467384508-removebg-preview_razsnk.png" 
  />
</div>
<div
  style="
    position: fixed;
    bottom: 18px;
    left: 50%;
    z-index: 1000;
  "
>
  <img
    alt="stamp"
    style="width: 80px; height: 80px; opacity: 0.9;"
    src="https://res.cloudinary.com/dtzmzpi4v/image/upload/v1756542661/approved_slquzf.png"
  />
</div>




      <!-- terms & conditions -->              
<div class="page-break"></div>
      <div
        style="
          margin-top: 24px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        "
      >
        <div
          style="
            background: #111;
            color: #fff;
            padding: 10px 12px;
            font-weight: 700;
          "
        >
          Terms &amp; Conditions
        </div>
        <div
          style="padding: 14px; font-size: 13px; line-height: 1.6; color: #222"
        >
          <ol style="padding-left: 16px">
            <li>
              <b
                >As per the above mentioned details, Timexbond Industries PVT LTD supplied to the customer ACM panels for the project:"
                BPCL".</b
              >
            </li>
            <li>
              <b
                >The commencement date for this warranty is from the date of
                dispatch of the ACM Panels from Timexbond Industries PVT LTD.</b
              >
            </li>
            <li>
              <b
                >Subjected to the conditions set forth herein, Timexbond Industries PVT LTD warrants the ACM panels to be free
                from defects in manufacturing for a period of 10 years, as per
                “Annexure-III” of BPCL “ACM Specification” in particular that</b
              >
            </li>
            <li>
              <b>Subject to fair wear and tear:</b>
              <ul>
                <li>
                  A. The coating surface will not flake, blister, check, crack
                  or Peel when exposed to the normal weather, except for minute
                  facturing, which may occur during fabrication of the panels.
                </li>
                <li>
                  B. Any colour changes or reduction of gloss of the surface
                  coating will be in uniform manner (within stipulated limits As
                  per BPCL Predefined Standard in "Annexure -III" of ACM
                  Specification under Gloss and Color Retention Standard of ECCA
                  T2 & 3) when surfaces are equally exposed to the sun and
                  elements. The determination of colour differences and gloss
                  reduction to be done on clean panels from which external
                  deposits and chalk have been removed.
                </li>
                <li>
                  C. This warranty will not be applicable to any damage or
                  failure that is caused by act of God, falling objects,
                  external forces, explosions, fire, riots, civil commotion,
                  war, radiation, or other similar or dissimilar occurrences
                  beyond Timexbond control.
                </li>
              </ul>
            </li>
            <li>
              <b>This Warranty is subject to the following Condition:</b>
              <ul>
                <li>
                  A. The panels not having been exposed to temperature exceeding
                  70 degree Celsius.
                </li>
                <li>
                  B. The panels have been installed in a way as to avoid
                  accumulation of water or moisture on the panel surfaces or
                  edges/joints.The edges and joints are sealed properly at the
                  time of installation to avoid the same
                </li>
                <li>
                  C. The warranty will not be applicable to any damage or
                  failure that is caused by act of God, falling objects,
                  external forces, explosions, fire, rights, civil commotion,
                  war, radiation, or other similar or dissimilar occurrences
                  beyond Seller control.
                </li>
                <li>
                  D. The panels are installed with correct arrow directions,
                  panels of different batches are not mixed together & have
                  observed alignment of the panels.
                </li>
                <li>
                  E. Any defects that may have occurred in the panels, not
                  having been caused by defects in other materials.
                </li>
                <li>F. The panels having been stored properly.</li>
                <li>G. The panels having been exposed to normal weathering.</li>
              </ul>
            </li>
            <li>
              <b>The above obligation of Timexbond Industries PVT LTD is expressly conditioned upon:</b>
              <ul>
                
                <li>
               
                  A. The ACM panels supplied by Timexbond Industries PVT LTD must be inspected immediately upon receipt by the
                  customer. defects established by such inspection must be
                  notified and claimed within 30 calendar days following receipt
                  of the defective panel. Concealed defects must be claimed
                  immediately upon discovery, the right to claim such concealed
                  effect share at any date expire at the end of the warranty
                  period stipulated in point 3. This warranty is subject to for
                  a period of 10 years only commencing from the date of dispatch
                  of materials to the customer. Any complaint received from a
                  customer during such  tenure
                  <div class="page-break"></div>
                   for defectiveness in materials and
                  which defectiveness qualify under this warranty, such complain
                  shall remain valid commencing from the date on which such
                  defectiveness in materials first brought to the notice of the
                  Company upto the date of expiry of such stipulated period of
                  10 years.
                </li>
                <li>
                  B. In case any panel should be found not to be in conformity
                  with the condition of this warranty agreement,Timexbond Industries PVT LTD/ Authorized Testing Laboratory,
                  upon being satisfied of the existence of such non conformity,
                  reserves the right an option to correct the same by either
                  replacing or repairing defective panels at their own cost
                  including dismantling, installation, Labor & transportation.
                </li>
                <li>
                  C. Since there may be a variance in the colour appearance
                  between the replacement or repair ACM panels and the original
                  installed ACM panel due to the normal exposure to sunlight,
                  temperature weather and aging of the originally installed
                  product, the variance shall not be indicative of a defect in
                  either the replacement or improved product of the original
                  installed product.
                </li>
                <li>
                  D. The agreement has been made in the Federal Republic of
                  India and shall be interpreted and constructed in accordance
                  with the laws of that state. In the event, any conflict
                  arising between the parties, same shall be settled under the
                  Indian Laws.
                </li>
                <li>
                  E. Any dispute is subjected to Maharashtra jurisdiction only
                </li>
              </ul>
            </li>
            <li>
              <b>
                All notices given under or pursuant to this warranty shall be in
                writing in English and sent by registered or certified mail,
                postage prepaid, return receipt requested, to the party to whom
                such notice is to be given as follows:</b
              >
              <br />
              <b>Timexbond Industries PVT LTD:</b> 
 401/402 Pratik Avenue, opp. Shiv Sagar Restaurant, Vile Parle East, Mumbai, Maharashtra 400057
              <br />
               <b>Buyer:</b>
               ${warrantyData.converter_details.firm_name},
               ${warrantyData.converter_details.address1}
            </li>
          </ol>

          <!-- Notice text -->
        <p style="font-size: 13px; margin-top: 20px;">
  Having clearly understood terms and conditions settled here in above,
  the parties do hereby affix their signature on the day mentioned above.
</p>

<!-- Signature row -->
<div
  style="
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 40px;
    position: relative;
  "
>
  <!-- Signature image -->
  <div style="flex: 1; text-align: center;">
  <img alt="Signature" style="width:120px; height:80px" src="https://res.cloudinary.com/dtzmzpi4v/image/upload/v1756533237/1756467384503-removebg-preview_uqx5vq.png"/>
  </div>

  <!-- Name -->
  <div style="flex: 1; text-align: center; font-size: 14px; font-weight: 600;">
    Rajni Harkhani
  </div>

  <!-- Designation -->
  <div style="flex: 1; text-align: center; font-size: 13px;">
    A.V.P
  </div>

  <!-- Date -->
  <div style="flex: 1; text-align: center; font-size: 13px;">
    ${warrantyData.warranty_date}
  </div>

  <!-- Approved stamp -->
  <div style="position: absolute; right: 100px; bottom: 0px;">
      <img  alt="stamp" style="width:80px; height:80px" src="https://res.cloudinary.com/dtzmzpi4v/image/upload/v1756533238/1756467384508-removebg-preview_razsnk.png"/>
  </div>
</div>

<!-- Dotted lines -->
<div
  style="
    display: flex;
    justify-content: space-between;
    margin-top: 15px;
  "
>
  <div
    style="
      flex: 1;
      text-align: center;
      border-top: 1px dotted #000;
      margin: 0 10px;
    "
  ></div>
  <div
    style="
      flex: 1;
      text-align: center;
      border-top: 1px dotted #000;
      margin: 0 10px;
    "
  ></div>
  <div
    style="
      flex: 1;
      text-align: center;
      border-top: 1px dotted #000;
      margin: 0 10px;
    "
  ></div>
  <div
    style="
      flex: 1;
      text-align: center;
      border-top: 1px dotted #000;
      margin: 0 10px;
    "
  ></div>
</div>

<!-- Labels -->
<div
  style="
    display: flex;
    justify-content: space-between;
    margin-top: 6px;
    font-size: 12px;
    font-weight: bold;
  "
>
  <div style="flex: 1; text-align: center;">
    Signature on behalf of the company 'Timexbond Industries PVT LTD'
  </div>
  <div style="flex: 1; text-align: center;">Name</div>
  <div style="flex: 1; text-align: center;">Designation</div>
  <div style="flex: 1; text-align: center;">Date</div>
</div>

      <!-- Footer -->
      <div
        style="
          margin-top: 24px;
          text-align: right;
          font-size: 12px;
          color: #666;
        "
      >
        Warranty Ref. No: ${warrantyData.warranty_number}
      </div>
    </div>
  </body>`;
};
