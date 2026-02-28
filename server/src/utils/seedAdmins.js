const User = require('../models/User');

const seedAdmins = async () => {
    try {
        const adminsToSeed = [
            {
                name: 'System Admin 1',
                email: 'admin1@poolx.com',
                password: 'adminpoolx',
                phone: 'N/A',
                isAdmin: true
            },
            {
                name: 'System Admin 2',
                email: 'admin2@poolx.com',
                password: 'adminpoolx',
                phone: 'N/A',
                isAdmin: true
            }
        ];

        for (const adminData of adminsToSeed) {
            const adminExists = await User.findOne({ email: adminData.email });
            if (!adminExists) {
                await User.create(adminData);
                console.log(`Seeded Admin: ${adminData.email}`);
            }
        }
    } catch (error) {
        console.error('Error seeding admins:', error);
    }
};

module.exports = seedAdmins;
