# Expense Tracker Frontend

A beautiful and responsive expense tracker web application built with HTML, CSS, JavaScript, and Tailwind CSS. This application integrates with your expense API to display and manage expenses with an attractive user interface.

## 🚀 Features

- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Real-time API Integration**: Fetches data from `http://localhost:8080/api/expenses`
- **Interactive UI**: Search, filter, and sort expenses with smooth animations
- **Statistics Dashboard**: View total expenses, count, and average amounts
- **Error Handling**: Graceful error handling with user-friendly messages
- **Loading States**: Professional loading indicators and empty states
- **Modern Design**: Beautiful gradient header, card shadows, and hover effects

## 📋 Prerequisites

- A web browser (Chrome, Firefox, Safari, etc.)
- Your expense API server running on `http://localhost:8080`
- Internet connection (for Tailwind CSS and Font Awesome CDNs)

## 🛠️ Installation & Setup

1. **Clone or Download the Project**
   ```bash
   # Navigate to your frontend directory
   cd D:\Classtesting\Frontend
   ```

2. **File Structure**
   ```
   Frontend/
   ├── index.html          # Main HTML file
   ├── script.js           # JavaScript functionality
   └── README.md           # This file
   ```

3. **Start Your API Server**
   - Make sure your expense API is running on `http://localhost:8080/api/expenses`
   - The API should return JSON data in this format:
   ```json
   [
     {
       "id": 2,
       "category": "Food",
       "amount": 500.0,
       "comments": "Lunch",
       "createdAt": "2025-09-25T15:13:46.295615",
       "updatedAt": "2025-09-25T15:13:46.295615"
     }
   ]
   ```

4. **Open the Application**
   - Open `index.html` in your web browser
   - Or use a local web server (recommended):
   ```bash
   # Using Python
   python -m http.server 3000
   
   # Using Node.js
   npx http-server -p 3000
   ```

## 🎨 UI Features

### Header Section
- **Gradient Background**: Beautiful purple-blue gradient
- **Total Amount Display**: Shows the sum of all expenses
- **Refresh Button**: Manually refresh data from the API

### Statistics Cards
- **Total Expenses**: Sum of all expense amounts
- **Total Items**: Number of expense records
- **Average**: Average expense amount

### Interactive Controls
- **Search Bar**: Search expenses by category, comments, or amount
- **Category Filter**: Filter expenses by specific categories
- **Sort Options**: Sort by date, amount, or category
- **Sort Order**: Toggle between ascending and descending order

### Expense Cards
- **Category Icons**: Dynamic icons based on expense category
- **Color Coding**: Different colors for different expense categories
- **Hover Effects**: Smooth animations when hovering over cards
- **Detailed Information**: Shows ID, amount, comments, date, and time

### Loading & Error States
- **Loading Spinner**: Shows while fetching data from API
- **Error Messages**: Clear error messages when API is unavailable
- **Empty State**: Friendly message when no expenses are found
- **No Results**: Helpful message when search/filter returns no results

## 🎯 Category Icons & Colors

The application automatically assigns icons and colors based on expense categories:

| Category | Icon | Color |
|----------|------|--------|
| Food | Utensils | Green |
| Transportation | Car | Blue |
| Entertainment | Gamepad | Purple |
| Shopping | Shopping Bag | Pink |
| Healthcare | Heartbeat | Red |
| Education | Graduation Cap | Indigo |
| Utilities | Bolt | Yellow |
| Travel | Plane | Teal |
| Fitness | Dumbbell | Orange |
| Other | Tag | Gray |

## 🔧 Customization

### Adding New Categories
To add new expense categories, update the `getCategoryIcon()` and `getCategoryColor()` functions in `script.js`:

```javascript
getCategoryIcon(category) {
    const icons = {
        'Food': 'utensils',
        'YourNewCategory': 'your-icon-name', // Add here
        // ... existing categories
    };
    return icons[category] || 'receipt';
}
```

### Changing Colors
Modify the color scheme by updating the Tailwind CSS classes or the custom CSS variables.

### API Configuration
Change the API endpoint by modifying the `apiUrl` in the `ExpenseTracker` class:

```javascript
constructor() {
    this.apiUrl = 'your-api-endpoint-here';
    // ... rest of constructor
}
```

## 📱 Responsive Design

The application is fully responsive and adapts to different screen sizes:

- **Desktop**: 3-column card layout with full sidebar
- **Tablet**: 2-column layout with adjusted spacing
- **Mobile**: Single-column layout with optimized touch targets

## 🔍 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📦 Dependencies

All dependencies are loaded via CDN:

- **Tailwind CSS**: `https://cdn.tailwindcss.com`
- **Font Awesome**: `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css`

## 🚨 Troubleshooting

### API Connection Issues
1. **CORS Errors**: Make sure your API server allows cross-origin requests
2. **Connection Refused**: Verify your API server is running on port 8080
3. **Network Errors**: Check your internet connection and firewall settings

### Display Issues
1. **Icons Not Loading**: Check internet connection for Font Awesome CDN
2. **Styling Issues**: Ensure Tailwind CSS CDN is loading properly
3. **JavaScript Errors**: Open browser developer tools to check console

### Performance
1. **Slow Loading**: Check API response time
2. **Browser Compatibility**: Use a modern browser that supports ES6+ features

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Feel free to contribute to this project by:
1. Reporting bugs
2. Suggesting new features
3. Improving documentation
4. Submitting pull requests

---

**Happy Expense Tracking! 💰📊**