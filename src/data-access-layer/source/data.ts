const todos = [
    {
        "id": 1,
        "todo": "Do something nice for someone you care about",
        "completed": true,
        "userId": 27
    },
    {
        "id": 2,
        "todo": "Memorize a poem",
        "completed": false,
        "userId": 11
    },
    {
        "id": 3,
        "todo": "Watch a classic movie",
        "completed": true,
        "userId": 15
    },
    {
        "id": 4,
        "todo": "Watch a documentary",
        "completed": false,
        "userId": 6
    },
    {
        "id": 5,
        "todo": "Invest in cryptocurrency",
        "completed": true,
        "userId": 25
    },
    {
        "id": 6,
        "todo": "Contribute code or a monetary donation to an open-source software project",
        "completed": true,
        "userId": 8
    },
    {
        "id": 7,
        "todo": "Solve a Rubik's cube",
        "completed": true,
        "userId": 30
    },
    {
        "id": 8,
        "todo": "Bake pastries for yourself and neighbor",
        "completed": true,
        "userId": 24
    },
    {
        "id": 9,
        "todo": "Go see a Broadway production",
        "completed": false,
        "userId": 14
    },
    {
        "id": 10,
        "todo": "Write a thank you letter to an influential person in your life",
        "completed": false,
        "userId": 26
    },
    {
        "id": 11,
        "todo": "Text a friend you haven't talked to in a long time",
        "completed": false,
        "userId": 1
    },
    {
        "id": 12,
        "todo": "Draw and color a Mandala",
        "completed": true,
        "userId": 2
    },
    {
        "id": 13,
        "todo": "Create a compost pile",
        "completed": false,
        "userId": 23
    },
    {
        "id": 14,
        "todo": "Make own LEGO creation",
        "completed": false,
        "userId": 15
    },
    {
        "id": 15,
        "todo": "Learn Javascript",
        "completed": false,
        "userId": 16
    },
    {
        "id": 16,
        "todo": "Volunteer at local food pantry",
        "completed": false,
        "userId": 26
    },
    {
        "id": 17,
        "todo": "Start a book you've never gotten around to reading",
        "completed": false,
        "userId": 30
    },
    {
        "id": 18,
        "todo": "Organize pantry",
        "completed": true,
        "userId": 26
    },
    {
        "id": 19,
        "todo": "Buy a new house decoration",
        "completed": false,
        "userId": 16
    },
    {
        "id": 20,
        "todo": "Plan a vacation you've always wanted to take",
        "completed": true,
        "userId": 19
    },
    {
        "id": 21,
        "todo": "Try a food you never tried before",
        "completed": false,
        "userId": 11
    },
    {
        "id": 22,
        "todo": "Visit a relative",
        "completed": false,
        "userId": 15
    },
    {
        "id": 23,
        "todo": "Learn to cook your favorite meal",
        "completed": true,
        "userId": 21
    },
    {
        "id": 24,
        "todo": "Learn to meditate",
        "completed": true,
        "userId": 10
    },
    {
        "id": 25,
        "todo": "Take a yoga class",
        "completed": true,
        "userId": 10
    },
    {
        "id": 26,
        "todo": "Try a new sport",
        "completed": true,
        "userId": 30
    },
    {
        "id": 27,
        "todo": "Visit a museum",
        "completed": true,
        "userId": 28
    },
    {
        "id": 28,
        "todo": "Read a book",
        "completed": true,
        "userId": 15
    },
    {
        "id": 29,
        "todo": "Go to the gym",
        "completed": false,
        "userId": 1
    },
    {
        "id": 30,
        "todo": "Start a garden",
        "completed": true,
        "userId": 4
    }
];;

const users = [
    {
        "id": 1,
        "name": "Emily Johnson",
        "email": "emily.johnson@x.dummyjson.com"
    },
    {
        "id": 2,
        "name": "Michael Williams",
        "email": "michael.williams@x.dummyjson.com"
    },
    {
        "id": 3,
        "name": "Sophia Brown",
        "email": "sophia.brown@x.dummyjson.com"
    },
    {
        "id": 4,
        "name": "James Davis",
        "email": "james.davis@x.dummyjson.com"
    },
    {
        "id": 5,
        "name": "Emma Miller",
        "email": "emma.miller@x.dummyjson.com"
    },
    {
        "id": 6,
        "name": "Olivia Wilson",
        "email": "olivia.wilson@x.dummyjson.com"
    },
    {
        "id": 7,
        "name": "Alexander Jones",
        "email": "alexander.jones@x.dummyjson.com"
    },
    {
        "id": 8,
        "name": "Ava Taylor",
        "email": "ava.taylor@x.dummyjson.com"
    },
    {
        "id": 9,
        "name": "Ethan Martinez",
        "email": "ethan.martinez@x.dummyjson.com"
    },
    {
        "id": 10,
        "name": "Isabella Anderson",
        "email": "isabella.anderson@x.dummyjson.com"
    },
    {
        "id": 11,
        "name": "Liam Garcia",
        "email": "liam.garcia@x.dummyjson.com"
    },
    {
        "id": 12,
        "name": "Mia Rodriguez",
        "email": "mia.rodriguez@x.dummyjson.com"
    },
    {
        "id": 13,
        "name": "Noah Hernandez",
        "email": "noah.hernandez@x.dummyjson.com"
    },
    {
        "id": 14,
        "name": "Charlotte Lopez",
        "email": "charlotte.lopez@x.dummyjson.com"
    },
    {
        "id": 15,
        "name": "William Gonzalez",
        "email": "william.gonzalez@x.dummyjson.com"
    },
    {
        "id": 16,
        "name": "Avery Perez",
        "email": "avery.perez@x.dummyjson.com"
    },
    {
        "id": 17,
        "name": "Evelyn Sanchez",
        "email": "evelyn.sanchez@x.dummyjson.com"
    },
    {
        "id": 18,
        "name": "Logan Torres",
        "email": "logan.torres@x.dummyjson.com"
    },
    {
        "id": 19,
        "name": "Abigail Rivera",
        "email": "abigail.rivera@x.dummyjson.com"
    },
    {
        "id": 20,
        "name": "Jackson Evans",
        "email": "jackson.evans@x.dummyjson.com"
    },
    {
        "id": 21,
        "name": "Madison Collins",
        "email": "madison.collins@x.dummyjson.com"
    },
    {
        "id": 22,
        "name": "Elijah Stewart",
        "email": "elijah.stewart@x.dummyjson.com"
    },
    {
        "id": 23,
        "name": "Chloe Morales",
        "email": "chloe.morales@x.dummyjson.com"
    },
    {
        "id": 24,
        "name": "Mateo Nguyen",
        "email": "mateo.nguyen@x.dummyjson.com"
    },
    {
        "id": 25,
        "name": "Harper Kelly",
        "email": "harper.kelly@x.dummyjson.com"
    },
    {
        "id": 26,
        "name": "Evelyn Gonzalez",
        "email": "evelyn.gonzalez@x.dummyjson.com"
    },
    {
        "id": 27,
        "name": "Daniel Cook",
        "email": "daniel.cook@x.dummyjson.com"
    },
    {
        "id": 28,
        "name": "Lily Lee",
        "email": "lily.lee@x.dummyjson.com"
    },
    {
        "id": 29,
        "name": "Henry Hill",
        "email": "henry.hill@x.dummyjson.com"
    },
    {
        "id": 30,
        "name": "Addison Wright",
        "email": "addison.wright@x.dummyjson.com"
    },
    {
        "id": 31,
        "name": "Gabriel Adams",
        "email": "gabriel.adams@x.dummyjson.com"
    },
    {
        "id": 32,
        "name": "Natalie Harris",
        "email": "natalie.harris@x.dummyjson.com"
    },
    {
        "id": 33,
        "name": "Carter Baker",
        "email": "carter.baker@x.dummyjson.com"
    },
    {
        "id": 34,
        "name": "Sofia Mitchell",
        "email": "sofia.mitchell@x.dummyjson.com"
    },
    {
        "id": 35,
        "name": "Jack Ward",
        "email": "jack.ward@x.dummyjson.com"
    },
    {
        "id": 36,
        "name": "Harper Turner",
        "email": "harper.turner@x.dummyjson.com"
    },
    {
        "id": 37,
        "name": "Mason Parker",
        "email": "mason.parker@x.dummyjson.com"
    },
    {
        "id": 38,
        "name": "Aria Roberts",
        "email": "aria.roberts@x.dummyjson.com"
    },
    {
        "id": 39,
        "name": "Lucas Gray",
        "email": "lucas.gray@x.dummyjson.com"
    },
    {
        "id": 40,
        "name": "Ella Adams",
        "email": "ella.adams@x.dummyjson.com"
    },
    {
        "id": 41,
        "name": "Evan Reed",
        "email": "evan.reed@x.dummyjson.com"
    },
    {
        "id": 42,
        "name": "Avery Carter",
        "email": "avery.carter@x.dummyjson.com"
    },
    {
        "id": 43,
        "name": "Benjamin Foster",
        "email": "benjamin.foster@x.dummyjson.com"
    },
    {
        "id": 44,
        "name": "Scarlett Wright",
        "email": "scarlett.wright@x.dummyjson.com"
    },
    {
        "id": 45,
        "name": "Lincoln Kelly",
        "email": "lincoln.kelly@x.dummyjson.com"
    },
    {
        "id": 46,
        "name": "Hannah Robinson",
        "email": "hannah.robinson@x.dummyjson.com"
    },
    {
        "id": 47,
        "name": "Nicholas Bailey",
        "email": "nicholas.bailey@x.dummyjson.com"
    },
    {
        "id": 48,
        "name": "Luna Russell",
        "email": "luna.russell@x.dummyjson.com"
    },
    {
        "id": 49,
        "name": "Jacob Cooper",
        "email": "jacob.cooper@x.dummyjson.com"
    },
    {
        "id": 50,
        "name": "Stella Hughes",
        "email": "stella.hughes@x.dummyjson.com"
    }
];
