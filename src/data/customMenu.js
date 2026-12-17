// The menu used by the "Build your own menu" page.
// To change a dish, edit the text. To add a dish, add a line to a list.
// To add a whole new menu, copy one { name, items } block.
// Spelling was tidied from your menu document: please read it once and correct anything you prefer.

export const MENU_SECTIONS = [
  {
    id: 'mehndi',
    title: 'Mehndi / Mayun',
    blurb: 'Lively spreads for mehndi and mayun nights',
    groups: [
      {
        name: 'Menu 1',
        items: [
          'Lahori Channy', 'Alu Bhujia', 'Puri Paratha (Live)', 'Fresh Green Salad',
          'Raita / Chatni', 'Achari Pyaz', 'Sooji Halwa', 'Green Tea',
        ],
      },
      {
        name: 'Menu 2',
        items: [
          'Seekh Kabab (Live)', 'Alu Bhujia', 'Lahori Channy', 'Puri Paratha (Live)', 'Fresh Green Salad',
          'Raita / Chatni', 'Achari Pyaz', 'Sooji Halwa', 'Green Tea',
        ],
      },
      {
        name: 'Menu 3',
        items: [
          'Seekh Kabab (Live)', 'Chicken Qorma / Karahi', 'Alu Channa Bhujia (Achari)', 'Lahori Channy',
          'Puri Paratha (Live)', 'Freshly Baked Naan', 'Fresh Green Salad', 'Achari Pyaz', 'Raita / Chatni',
          'Sooji Halwa', 'Green Tea',
        ],
      },
      {
        name: 'Menu 4',
        items: [
          'Chicken Tikka (Live)', 'Reshmi Kebab (Live)', 'Alu Achari Bhujia', 'Lahori Channy', 'Sooji Halwa',
          'Puri / Paratha (Live)', 'Freshly Baked Naan / Taftan', 'Salad (3 types)', 'Achari Pyaz', 'Green Tea',
        ],
      },
      {
        name: 'Menu 5',
        items: [
          'Chicken Boti Tikka (Live)', 'Chicken Reshmi Kebab', 'Chicken Qorma / Karahi', 'Alu Achari Bhujia',
          'Lahori Channy', 'Sooji Halwa', 'Puri / Paratha (Live)', 'Freshly Baked Naan / Taftan',
          'Salad (3 types)', 'Achari Pyaz', 'Kulfa Falooda / Gulab Jaman', 'Green Tea',
        ],
      },
      {
        name: 'Menu 6',
        items: [
          'Chicken Tikka (Live)', 'Reshmi Kebab (Live)', 'Alu Achari Bhujia', 'Lahori Channy', 'Sooji Halwa',
          'Puri / Paratha (Live)', 'Freshly Baked Naan / Taftan', 'Salad (3 types)', 'Achari Pyaz', 'Green Tea',
        ],
      },
    ],
  },
  {
    id: 'reception',
    title: 'Reception',
    blurb: 'Full wedding and reception dinners',
    groups: [
      {
        name: 'Menu 1',
        items: ['Chicken Qorma', 'Chicken Pulao', 'Variety of Naan', 'Fresh Salad', 'Raita', 'Kheer / Fruit Trifle', 'Green Tea'],
      },
      {
        name: 'Menu 2',
        items: ['Mutton Qorma', 'Chicken Biryani', 'Variety of Naan', 'Salad (3 types)', 'Raita', 'Kheer / Fruit Trifle', 'Green Tea'],
      },
      {
        name: 'Menu 3',
        items: [
          'Chicken Qorma / Karahi', 'Chicken Biryani / Pulao', 'Chicken Tikka Boti', 'Reshmi Seekh Kabab',
          'Variety of Naan', 'Salad (3 types)', 'Raita', 'Kheer / Firni', 'Fruit Trifle', 'Green Tea',
        ],
      },
      {
        name: 'Menu 4',
        items: [
          'Mutton Qorma', 'Chicken White Qorma', 'Chicken Biryani / Pulao', 'Chicken Tikka Boti',
          'Reshmi Seekh Kabab', 'Palak Paneer', 'Variety of Naan', 'Raita', 'Variety of Salad',
          'Kheer / Firni', 'Fruit Trifle', 'Green Tea',
        ],
      },
      {
        name: 'Menu 5',
        items: [
          'Fried Fish & Chips', 'Chicken Tikka Boti / Steam Roast', 'Reshmi Seekh Kabab', 'Mutton Badami Qorma',
          'Beef Karahi (B/L)', 'Palak Paneer / Palak Kofta', 'Chicken Biryani', 'Variety of Naan',
          'Variety of Salad', 'Raita', 'Kheer / Fruit Trifle', 'Gajar Halwa / Gulaab Jaman', 'Green Tea',
        ],
      },
      {
        name: 'Menu 6',
        items: [
          'Fried Fish & Chips', 'Chicken Tikka Boti / Steam Roast', 'Reshmi Seekh Kabab', 'Mutton Qorma',
          'Chicken Karahi (White / Red)', 'Chicken Biryani / Pulao', 'Palak Paneer / Palak Kofta',
          'Variety of Naan', 'Variety of Salad', 'Raita', 'Gajar Halwa / Kulfa Falooda',
          'Kheer / Fruit Trifle', 'Green Tea',
        ],
      },
      {
        name: 'Menu 7',
        items: [
          'Fried Foiled Roast / Fried Champ', 'Fried Fish & Chips', 'Chicken Malai Boti', 'Reshmi Seekh Kabab',
          'Mutton White Qorma', 'Chicken Makhni Karahi', 'Chicken Biryani / Kabli Pulao', 'Variety of Naan',
          'Variety of Salad', 'Raita', 'Gulaab Jaman (Hot)', 'Fruit Trifle', 'Kulfa Falooda', 'Green Tea',
        ],
      },
      {
        name: 'Menu 8',
        items: [
          'Chicken Broast / Chicken Irani Botti', 'Green Chili Kabab', 'Chicken Manchurian', 'Chicken Fried Rice',
          'Mutton White Qorma', 'Palak Paneer', 'Variety of Naan', 'Salad (3 types)', 'Raita',
          'Chocolate Mousse', 'Egg Pudding', 'Green Tea',
        ],
      },
      {
        name: 'Menu 9',
        items: [
          'Balochi Tikka', 'Mutton Joint Roast / Danda Roast', 'Chicken Leg Piece', 'Battera BBQ', 'Fish & Chips',
          'Chicken Malai Botti', 'Mutton Kunnah', 'Chicken Makhni Handi (B/L)', 'Palak Paneer',
          'Chicken Shashlik (Gravy)', 'Egg Fried Rice', 'Kabli Pulao', 'Variety of Naan', 'Salad Bar', 'Raita',
          'Ras Malai', 'Gulaab Jaman', 'Fruit Trifle', 'Green Tea',
        ],
      },
      {
        name: 'Menu 10',
        items: [
          'Fried Prawn', 'Mutton Foiled Roast', 'Chicken Broast', 'Fish Tikka', 'Magaz Fried',
          'Reshmi Seekh Kabab', 'Battera BBQ', 'Namkeen Dumba BBQ', 'Mutton Badami Qorma', 'Chicken White Qorma',
          'Sauteed Vegetables', 'Chicken Chowmein', 'Chicken Shashlik (Gravy)', 'Mutton Pulao',
          'Vegetable Fried Rice', 'Variety of Naan', 'Salad Bar', 'Raita', 'Sweet Bar', 'Green Tea',
        ],
      },
      {
        name: 'Menu 11',
        items: [
          'Beef Qorma / Karahi', 'Chicken Biryani / Chicken Pulao', 'Live Tandoor', 'Salad (3 types)', 'Raita',
          'Kheer / Fruit Trifle', 'Green Tea',
        ],
      },
    ],
  },
  {
    id: 'hitea',
    title: 'Hi Tea',
    blurb: 'Light bites for tea parties',
    groups: [
      {
        name: 'Menu 1',
        items: ['Cookies', 'Assorted Sandwiches', 'Chicken Patties', 'Mini Vegetable Samosa', 'Gulaab Jaman', 'Tea / Green Tea'],
      },
      {
        name: 'Menu 2',
        items: [
          'Cookies', 'Vegetable Samosa', 'Spring Roll', 'Shami Kabab', 'Chicken Wings', 'Fruit Cake Slice',
          'Live Jalebi', 'Tea / Green Tea',
        ],
      },
      {
        name: 'Menu 3',
        items: [
          'Cookies', 'Club Sandwich', 'Finger Fish', 'Chicken Patties', 'Mini Samosa', 'Vegetable Spring Roll',
          'Marble Cake Slice', 'Gulaab Jaman', 'Tea / Green Tea',
        ],
      },
    ],
  },
  {
    id: 'stalls',
    title: 'Food Stalls',
    blurb: 'Live stalls your guests will love',
    groups: [
      {
        name: 'Food Stalls',
        items: [
          'Gol Gappay', 'Dahi Bhalay', 'Channa Chat', 'Fruit Chat', 'French Fries', 'Shami Kabab Burger',
          'Zinger Burger', 'Live Jalebi', 'Paan Stall',
        ],
      },
    ],
  },
  {
    id: 'addons',
    title: 'Add-ons',
    blurb: 'Extra dishes, desserts and drinks',
    groups: [
      {
        name: 'Starters',
        items: [
          'Chicken Corn Soup', 'Chicken Hot & Sour Soup', 'Crackers', 'Mint Margarita', 'Juices', 'Cold Drinks',
          'Mineral Water', 'Cold Drink Tin Pack',
        ],
      },
      {
        name: 'Chicken Dishes',
        items: [
          'Chicken White Qorma', 'Chicken Boneless Handi', 'Chicken Achari Handi (Boneless)',
          'Chicken Ginger (Boneless)', 'Chicken Jalfrezi', 'Chicken Malai Botti', 'Chicken Pakora',
        ],
      },
      {
        name: 'Desserts',
        items: [
          'Lab-e-Shireen', 'Gulaab Jaman', 'Shahi Tukray', 'Daal Halwa', 'Anda Halwa', 'Paitha Halwa',
          'Lauki Halwa', 'Cake Halwa', 'Gajar Halwa', 'Kulfi', 'Kulfa Falooda', 'Ice Cream', 'Zarda',
          'Egg Pudding', 'Kheer', 'Firni', 'Fruit Custard', 'Fruit Trifle', 'Chocolate Mousse',
        ],
      },
      {
        name: 'Mutton Dishes',
        items: ['Whole Lamb Roast', 'Mutton Steam Roast', 'Mutton Chops BBQ', 'Mutton Seekh Kabab', 'Mutton Palak'],
      },
      {
        name: 'Beef Dishes',
        items: ['Beef Qorma / Karahi', 'Kabli Pulao', 'Beef Chatkhara Botti', 'Beef Seekh Kabab', 'Beef Steam Roast'],
      },
      {
        name: 'Others',
        items: ['Mixed Vegetable', 'Daal Makhni', 'Palak Paneer', 'Salad Bar', 'Sweet Bar'],
      },
    ],
  },
];

// The same dish in the same section counts once, even if it appears in several menus
export const itemKey = (sectionId, name) => `${sectionId}::${name.toLowerCase()}`;

export const MAX_ITEMS = 150;