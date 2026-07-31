/* =========================================
   HBN ELECTRICALS
   STOCK MANAGEMENT SYSTEM
========================================= */


/* =========================================
   STORAGE
========================================= */

const STORAGE_KEY = "hbnStockData";


/* =========================================
   STOCK DATA
========================================= */

let stocks =
    JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    ) || [];


/* =========================================
   CURRENT FILTER
========================================= */

let currentFilter = "all";


/* =========================================
   SAVE DATA
========================================= */

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(stocks)
    );

}


/* =========================================
   ADD NEW STOCK
========================================= */

document
    .getElementById("addStockForm")
    .addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const name =
                document
                    .getElementById("itemName")
                    .value
                    .trim();


            const total =
                Number(
                    document
                        .getElementById("totalQuantity")
                        .value
                );


            const unit =
                document
                    .getElementById("unit")
                    .value;


            const addDate = document.getElementById("addDate").value;

            const lowLimit =
                Number(
                    document
                        .getElementById("lowLimit")
                        .value
                );


            /* VALIDATION */

            if (
                !name ||
                total <= 0 ||
                !unit
            ) {

                alert(
                    "Please enter valid stock details."
                );

                return;

            }


            /* CHECK EXISTING ITEM */

            const existingItem =
                stocks.find(
                    item =>
                        item.name.toLowerCase() ===
                        name.toLowerCase() &&
                        item.unit === unit
                );


            /* EXISTING ITEM */

            if (existingItem) {

                const addMore =
                    confirm(
                        "This item already exists.\n\n" +
                        "Do you want to add this quantity to existing stock?"
                    );


                if (!addMore) {

                    return;

                }


                existingItem.total += total;

                existingItem.lowLimit =
                    lowLimit;

                existingItem.lastAddDate =
                    addDate;

            }


            /* NEW ITEM */

            else {

                const newItem = {

                    id: Date.now(),

                    name: name,

                    total: total,

                    used: 0,

                    unit: unit,

                    lowLimit: lowLimit,

                    firstAddDate: addDate,

                    lastAddDate: addDate,

                    useHistory: []

                };


                stocks.push(newItem);

            }


            /* SAVE */

            saveData();


            /* RESET FORM */

            this.reset();


            document
                .getElementById("lowLimit")
                .value = 10;


            /* UPDATE */

            updateDashboard();

            renderStockList();

            updateUsedItemDropdown();


            alert(
                "Stock successfully added."
            );

        }
    );


/* =========================================
   USE / REMOVE STOCK
========================================= */

document
    .getElementById("usedStockForm")
    .addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const itemId =
                Number(
                    document
                        .getElementById("usedItem")
                        .value
                );


            const quantity =
                Number(
                    document
                        .getElementById("usedQuantity")
                        .value
                );


            const usedDate = document.getElementById("usedDate").value;

            const item =
                stocks.find(
                    stock =>
                        stock.id === itemId
                );


            /* ITEM CHECK */

            if (!item) {

                alert(
                    "Please select an item."
                );

                return;

            }


            /* QUANTITY CHECK */

            if (
                !quantity ||
                quantity <= 0
            ) {

                alert(
                    "Please enter a valid quantity."
                );

                return;

            }


            /* REMAINING STOCK */

            const remaining =
                item.total - item.used;


            /* NOT ENOUGH STOCK */

            if (
                quantity > remaining
            ) {

                alert(
                    "Not enough stock available.\n\n" +
                    "Remaining Stock: " +
                    remaining +
                    " " +
                    item.unit
                );

                return;

            }


            /* UPDATE USED */

            item.used += quantity;

            if(!item.useHistory){item.useHistory=[];}
            item.useHistory.push({quantity: quantity, date: usedDate});


            /* SAVE */

            saveData();


            /* RESET FORM */

            this.reset();


            /* UPDATE */

            updateDashboard();

            renderStockList();

            updateUsedItemDropdown();


            alert(
                quantity +
                " " +
                item.unit +
                " used successfully."
            );

        }
    );


/* =========================================
   UPDATE DASHBOARD
========================================= */

function updateDashboard() {


    /* TOTAL ITEMS */

    const totalItems =
        stocks.length;


    /* TOTAL STOCK */

    const totalStock =
        stocks.reduce(
            (sum, item) =>
                sum + item.total,
            0
        );


    /* TOTAL USED */

    const totalUsed =
        stocks.reduce(
            (sum, item) =>
                sum + item.used,
            0
        );


    /* REMAINING */

    const remainingStock =
        stocks.reduce(
            (sum, item) =>
                sum +
                (item.total - item.used),
            0
        );


    /* LOW STOCK */

    const lowStock =
        stocks.filter(
            item =>
                (item.total - item.used)
                <=
                item.lowLimit
        ).length;


    /* UPDATE HTML */

    document
        .getElementById("totalItems")
        .textContent =
        totalItems;


    document
        .getElementById("totalStock")
        .textContent =
        totalStock;


    document
        .getElementById("totalUsed")
        .textContent =
        totalUsed;


    document
        .getElementById("remainingStock")
        .textContent =
        remainingStock;


    document
        .getElementById("lowStock")
        .textContent =
        lowStock;

}


/* =========================================
   SHOW ITEMS
========================================= */

function showItems(filter) {


    currentFilter =
        filter;


    const titles = {

        all:
            "All Items",

        stock:
            "Total Stock - All Items",

        used:
            "Used Stock - All Items",

        remaining:
            "Remaining Stock - All Items",

        low:
            "⚠️ Low Stock Items"

    };


    document
        .getElementById("listTitle")
        .textContent =
        titles[filter];


    renderStockList();


    /* SCROLL TO LIST */

    document
        .querySelector(".list-box")
        .scrollIntoView({
            behavior: "smooth"
        });

}


/* =========================================
   RENDER STOCK LIST
========================================= */

function renderStockList() {


    const list =
        document
            .getElementById("stockList");


    const search =
        document
            .getElementById("searchInput")
            .value
            .toLowerCase()
            .trim();


    /* SEARCH FILTER */

    let filteredStocks =
        stocks.filter(
            item =>
                item.name
                    .toLowerCase()
                    .includes(search)
        );


    /* LOW STOCK FILTER */

    if (
        currentFilter === "low"
    ) {

        filteredStocks =
            filteredStocks.filter(
                item =>
                    (item.total - item.used)
                    <=
                    item.lowLimit
            );

    }


    /* EMPTY */

    if (
        filteredStocks.length === 0
    ) {

        list.innerHTML = `

            <div class="empty">

                No matching stock found.

            </div>

        `;

        return;

    }


    /* CREATE LIST */

    list.innerHTML =
        filteredStocks
            .map(
                item => {


                    const remaining =
                        item.total -
                        item.used;


                    const isLow =
                        remaining <=
                        item.lowLimit;


                    return `

                        <div class="stock-item">

                            <div class="stock-top">

                                <h3>
                                    📦
                                    ${escapeHTML(item.name)}
                                </h3>


                                <span
                                    class="status ${
                                        isLow
                                            ? "low"
                                            : "ok"
                                    }"
                                >

                                    ${
                                        isLow
                                            ? "⚠️ LOW STOCK"
                                            : "✓ IN STOCK"
                                    }

                                </span>

                            </div>


                            <div class="stock-details">


                                <div class="detail">

                                    <span>
                                        Total
                                    </span>

                                    <strong>
                                        ${item.total}
                                    </strong>

                                </div>


                                <div class="detail">

                                    <span>
                                        Used
                                    </span>

                                    <strong>
                                        ${item.used}
                                    </strong>

                                </div>


                                <div class="detail">

                                    <span>
                                        Remaining
                                    </span>

                                    <strong>
                                        ${remaining}
                                    </strong>

                                </div>


                                <div class="detail">

                                    <span>
                                        Unit
                                    </span>

                                    <strong>
                                        ${escapeHTML(item.unit)}
                                    </strong>

                                </div>


                                <div class="detail">

                                    <span>
                                        First Add Date
                                    </span>

                                    <strong>
                                        ${item.firstAddDate || item.addDate || "-"}
                                    </strong>

                                </div>

                                <div class="detail">

                                    <span>
                                        Last Add Date
                                    </span>

                                    <strong>
                                        ${item.lastAddDate || item.addDate || "-"}
                                    </strong>

                                </div>


                                <div class="detail">

                                    <span>
                                        Last Used
                                    </span>

                                    <strong>
                                        ${(item.useHistory && item.useHistory.length) ? item.useHistory[item.useHistory.length-1].date : "-"}
                                    </strong>

                                </div>


                            </div>


                            <p class="low-limit">

                                Low Stock Limit:
                                ${item.lowLimit}

                            </p>


                            <button
                                type="button"
                                class="delete-btn"
                                onclick="deleteItem(${item.id})"
                            >

                                🗑️ Delete Item

                            </button>


                        </div>

                    `;

                }
            )
            .join("");

}


/* =========================================
   SEARCH
========================================= */

document
    .getElementById("searchInput")
    .addEventListener(
        "input",
        renderStockList
    );


/* =========================================
   UPDATE USED ITEM DROPDOWN
========================================= */

function updateUsedItemDropdown() {


    const select =
        document
            .getElementById("usedItem");


    select.innerHTML = `

        <option value="">
            Select Item
        </option>

    `;


    stocks.forEach(
        item => {


            const remaining =
                item.total -
                item.used;


            /* ONLY AVAILABLE ITEMS */

            if (
                remaining > 0
            ) {

                const option =
                    document
                        .createElement("option");


                option.value =
                    item.id;


                option.textContent =
                    item.name +
                    " - Remaining: " +
                    remaining +
                    " " +
                    item.unit;


                select.appendChild(
                    option
                );

            }

        }
    );

}


/* =========================================
   DELETE SINGLE ITEM
========================================= */

function deleteItem(id) {


    const usedDate = document.getElementById("usedDate").value;

            const item =
        stocks.find(
            stock =>
                stock.id === id
        );


    if (!item) {

        return;

    }


    const confirmDelete =
        confirm(

            "Are you sure you want to delete:\n\n" +
            item.name +
            "\n\nThis item will be permanently deleted."

        );


    if (!confirmDelete) {

        return;

    }


    stocks =
        stocks.filter(
            stock =>
                stock.id !== id
        );


    saveData();


    updateDashboard();

    renderStockList();

    updateUsedItemDropdown();


    alert(
        "Item deleted successfully."
    );

}


/* =========================================
   RESET ALL DATA
========================================= */

function resetAllData() {


    if (
        stocks.length === 0
    ) {

        alert(
            "There is no stock data to reset."
        );

        return;

    }


    const confirmReset =
        confirm(

            "⚠️ WARNING!\n\n" +

            "All stock data will be permanently deleted.\n\n" +

            "This includes:\n" +

            "• All Items\n" +

            "• Total Stock\n" +

            "• Used Stock\n" +

            "• Remaining Stock\n\n" +

            "Are you sure you want to continue?"

        );


    if (!confirmReset) {

        return;

    }


    /* CLEAR ARRAY */

    stocks = [];


    /* CLEAR LOCAL STORAGE */

    localStorage.removeItem(
        STORAGE_KEY
    );


    /* RESET FILTER */

    currentFilter =
        "all";


    document
        .getElementById("listTitle")
        .textContent =
        "All Items";


    /* UPDATE */

    updateDashboard();

    renderStockList();

    updateUsedItemDropdown();


    alert(
        "✅ All stock data has been successfully cleared."
    );

}


/* =========================================
   SECURITY HELPER
========================================= */

function escapeHTML(text) {


    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;

}


/* =========================================
   INITIALIZE APP
========================================= */

updateDashboard();

renderStockList();

updateUsedItemDropdown();

function generateDateReport(){
 const from=document.getElementById('fromDate').value;
 const to=document.getElementById('toDate').value;
 const report=document.getElementById('dateReport');
 const items=JSON.parse(localStorage.getItem('stockItems') || '[]');

 let html='<table border="1" cellpadding="5"><tr><th>Item</th><th>Add Date</th><th>Used Qty</th><th>Last Used</th></tr>';

 items.forEach(item=>{
   const last=(item.useHistory && item.useHistory.length)
      ? item.useHistory[item.useHistory.length-1].date : '';

   const addMatch=!from || (item.addDate && item.addDate>=from && (!to || item.addDate<=to));
   const useMatch=!from || (last && last>=from && (!to || last<=to));

   if(addMatch || useMatch){
      html += `<tr>
      <td>${item.name || ''}</td>
      <td>${item.addDate || '-'}</td>
      <td>${item.used || 0}</td>
      <td>${last || '-'}</td>
      </tr>`;
   }
 });

 html+='</table>';
 report.innerHTML=html;
}
