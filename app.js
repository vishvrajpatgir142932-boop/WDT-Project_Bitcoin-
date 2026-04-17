// app.js - Handles Crypto Market Data, AJAX/Fetch, DOM Manipulation

const API_URL = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false';

// Function to fetch and display market data using Fetch API (AJAX concept)
async function fetchMarketData() {
    const marketTableBody = document.getElementById('market-data');
    if (!marketTableBody) return; // Only run on market.html

    const loader = document.getElementById('loader');
    
    try {
        loader.style.display = 'block';
        const response = await fetch(API_URL);
        const data = await response.json();
        
        // Save to localStorage for quick access on other pages
        localStorage.setItem('cryptoData', JSON.stringify(data));
        
        renderMarketTable(data);
    } catch (error) {
        console.error('Error fetching data:', error);
        marketTableBody.innerHTML = `<tr><td colspan="5" class="text-center text-red-500 py-4">Failed to load market data. Please try again later.</td></tr>`;
    } finally {
        loader.style.display = 'none';
    }
}

// Function to render data to the DOM
function renderMarketTable(data) {
    const marketTableBody = document.getElementById('market-data');
    marketTableBody.innerHTML = '';

    data.forEach(coin => {
        // JS Type conversion & Math
        const price = parseFloat(coin.current_price).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
        const change = parseFloat(coin.price_change_percentage_24h).toFixed(2);
        const changeClass = change >= 0 ? 'text-green-500' : 'text-red-500';
        const changeIcon = change >= 0 ? '▲' : '▼';

        const row = document.createElement('tr');
        row.className = 'border-b border-gray-700 hover:bg-gray-800 transition duration-150';

        row.innerHTML = `
            <td class="py-4 px-6 flex items-center gap-3">
                <img src="${coin.image}" alt="${coin.name}" class="w-8 h-8 rounded-full">
                <span class="font-bold">${coin.name}</span>
                <span class="text-gray-500 text-sm uppercase">${coin.symbol}</span>
            </td>
            <td class="py-4 px-6 font-mono">${price}</td>
            <td class="py-4 px-6 ${changeClass} font-semibold">${changeIcon} ${Math.abs(change)}%</td>
            <td class="py-4 px-6 hidden md:table-cell">$${coin.market_cap.toLocaleString()}</td>
            <td class="py-4 px-6 text-right">
                <button onclick="openBuyModal('${coin.id}', '${coin.name}', ${coin.current_price})" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition shadow hover:shadow-lg transform hover:-translate-y-1">Buy</button>
            </td>
        `;

        marketTableBody.appendChild(row);
    });
}

// Check auth before buying
function openBuyModal(coinId, coinName, coinPrice) {
    const session = localStorage.getItem('sessionUser');
    if (!session) {
        alert("You must be logged in to buy crypto.");
        window.location.href = 'login.html';
        return;
    }
    
    // Store selected coin and redirect to buy page
    const selectedCoin = { id: coinId, name: coinName, price: coinPrice };
    localStorage.setItem('selectedCoin', JSON.stringify(selectedCoin));
    window.location.href = 'buy.html';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchMarketData();
});
