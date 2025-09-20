const mongoose = require('mongoose');
const CustomizationTemplate = require('../models/CustomizationTemplate');
require('dotenv').config();

const templates = [
    {
        name: 'Classic Sneaker',
        description: 'A timeless sneaker design perfect for everyday wear',
        basePrice: 120,
        category: 'sneakers',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=200&fit=crop',
        customizableParts: [
            {
                name: 'Body',
                type: 'body',
                defaultColor: '#3B82F6',
                availableColors: [
                    { name: 'Blue', hex: '#3B82F6', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 },
                    { name: 'Red', hex: '#EF4444', priceModifier: 5 },
                    { name: 'Green', hex: '#10B981', priceModifier: 5 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Premium', priceModifier: 20 }
                ]
            },
            {
                name: 'Sole',
                type: 'sole',
                defaultColor: '#FFFFFF',
                availableColors: [
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'Gray', hex: '#6B7280', priceModifier: 0 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Cushioned', priceModifier: 15 }
                ]
            },
            {
                name: 'Laces',
                type: 'laces',
                defaultColor: '#000000',
                availableColors: [
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 },
                    { name: 'Blue', hex: '#3B82F6', priceModifier: 0 },
                    { name: 'Red', hex: '#EF4444', priceModifier: 0 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Waxed', priceModifier: 5 }
                ]
            }
        ]
    },
    {
        name: 'Running Shoe',
        description: 'High-performance running shoe with advanced cushioning',
        basePrice: 150,
        category: 'sports',
        image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=300&h=200&fit=crop',
        customizableParts: [
            {
                name: 'Upper',
                type: 'body',
                defaultColor: '#000000',
                availableColors: [
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 },
                    { name: 'Blue', hex: '#3B82F6', priceModifier: 0 },
                    { name: 'Red', hex: '#EF4444', priceModifier: 5 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Breathable', priceModifier: 25 }
                ]
            },
            {
                name: 'Midsole',
                type: 'sole',
                defaultColor: '#FFFFFF',
                availableColors: [
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'Blue', hex: '#3B82F6', priceModifier: 10 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Max Cushion', priceModifier: 30 }
                ]
            }
        ]
    },
    {
        name: 'Dress Shoe',
        description: 'Elegant formal shoe for business and special occasions',
        basePrice: 200,
        category: 'formal',
        image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=200&fit=crop',
        customizableParts: [
            {
                name: 'Upper',
                type: 'body',
                defaultColor: '#000000',
                availableColors: [
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'Brown', hex: '#8B4513', priceModifier: 0 },
                    { name: 'Dark Brown', hex: '#654321', priceModifier: 10 },
                    { name: 'Navy', hex: '#1E3A8A', priceModifier: 15 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Premium Leather', priceModifier: 50 }
                ]
            },
            {
                name: 'Sole',
                type: 'sole',
                defaultColor: '#8B4513',
                availableColors: [
                    { name: 'Brown', hex: '#8B4513', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Leather', priceModifier: 30 }
                ]
            }
        ]
    },
    {
        name: 'Ankle Boot',
        description: 'Stylish ankle boot perfect for casual and semi-formal wear',
        basePrice: 180,
        category: 'boots',
        image: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=300&h=200&fit=crop',
        customizableParts: [
            {
                name: 'Upper',
                type: 'body',
                defaultColor: '#8B4513',
                availableColors: [
                    { name: 'Brown', hex: '#8B4513', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'Tan', hex: '#D2B48C', priceModifier: 10 },
                    { name: 'Gray', hex: '#6B7280', priceModifier: 5 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Suede', priceModifier: 25 }
                ]
            },
            {
                name: 'Sole',
                type: 'sole',
                defaultColor: '#8B4513',
                availableColors: [
                    { name: 'Brown', hex: '#8B4513', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Rubber', priceModifier: 15 }
                ]
            },
            {
                name: 'Laces',
                type: 'laces',
                defaultColor: '#8B4513',
                availableColors: [
                    { name: 'Brown', hex: '#8B4513', priceModifier: 0 },
                    { name: 'Black', hex: '#000000', priceModifier: 0 },
                    { name: 'White', hex: '#FFFFFF', priceModifier: 0 }
                ],
                styles: [
                    { name: 'Standard', priceModifier: 0 },
                    { name: 'Waxed', priceModifier: 5 }
                ]
            }
        ]
    }
];

const seedTemplates = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kickslab');
        console.log('Connected to MongoDB');

        // Clear existing templates
        await CustomizationTemplate.deleteMany({});
        console.log('Cleared existing templates');

        // Insert new templates
        await CustomizationTemplate.insertMany(templates);
        console.log('Seeded customization templates');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding templates:', error);
        process.exit(1);
    }
};

seedTemplates();

