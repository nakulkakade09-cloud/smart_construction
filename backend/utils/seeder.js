const User = require('../models/User');
const Worker = require('../models/Worker');
const Contractor = require('../models/Contractor');

/**
 * Seed initial workers and a demo contractor if none exist in the database.
 * This guarantees the Contractor hiring flow has real workers to discover and hire immediately.
 */
async function seedDefaultData() {
  try {
    const workerCount = await Worker.countDocuments();
    if (workerCount > 0) {
      return;
    }

    console.log('🌱 Seeding initial demo workers and contractor into MongoDB...');

    const demoWorkers = [
      {
        email: 'ramesh.mason@smartcon.in',
        name: 'Ramesh Pawar',
        role: 'worker',
        phone: '+91 98230 11223',
        password: 'password123',
        skills: ['skillMason'],
        experience: 7,
        location: 'Nashik, Maharashtra',
        availability: true,
        rating: 4.8,
        profilePic: '👷‍♂️',
        prices: [
          { serviceId: 'skillMason', serviceName: 'Brick & Stone Masonry', price: 800, priceType: 'fixed', unit: 'per_day' }
        ],
      },
      {
        email: 'sunil.electrician@smartcon.in',
        name: 'Sunil Shinde',
        role: 'worker',
        phone: '+91 98230 44556',
        password: 'password123',
        skills: ['skillElectrician'],
        experience: 5,
        location: 'Pune, Maharashtra',
        availability: true,
        rating: 4.9,
        profilePic: '⚡',
        prices: [
          { serviceId: 'skillElectrician', serviceName: 'Electrical Wiring & Fittings', price: 500, priceType: 'fixed', unit: 'per_visit' }
        ],
      },
      {
        email: 'vijay.plumber@smartcon.in',
        name: 'Vijay Jadhav',
        role: 'worker',
        phone: '+91 98230 77889',
        password: 'password123',
        skills: ['skillPlumber'],
        experience: 4,
        location: 'Mumbai, Maharashtra',
        availability: true,
        rating: 4.7,
        profilePic: '🔧',
        prices: [
          { serviceId: 'skillPlumber', serviceName: 'Plumbing & Pipe Fitting', price: 500, priceType: 'fixed', unit: 'per_visit' }
        ],
      },
      {
        email: 'ganesh.carpenter@smartcon.in',
        name: 'Ganesh More',
        role: 'worker',
        phone: '+91 98230 99001',
        password: 'password123',
        skills: ['skillCarpenter'],
        experience: 8,
        location: 'Nashik, Maharashtra',
        availability: true,
        rating: 4.8,
        profilePic: '🔨',
        prices: [
          { serviceId: 'skillCarpenter', serviceName: 'Furniture & Woodwork', price: 750, priceType: 'negotiable', unit: 'per_day' }
        ],
      },
      {
        email: 'suresh.labor@smartcon.in',
        name: 'Suresh Patil',
        role: 'worker',
        phone: '+91 98230 33445',
        password: 'password123',
        skills: ['skillLabor'],
        experience: 3,
        location: 'Nashik, Maharashtra',
        availability: true,
        rating: 4.6,
        profilePic: '👷',
        prices: [
          { serviceId: 'skillLabor', serviceName: 'General Construction Labor', price: 450, priceType: 'fixed', unit: 'per_day' }
        ],
      }
    ];

    for (const w of demoWorkers) {
      let user = await User.findOne({ email: w.email });
      if (!user) {
        user = await User.create({
          name: w.name,
          email: w.email,
          phone: w.phone,
          password: w.password,
          role: w.role,
        });
      }

      await Worker.create({
        userId: user._id,
        name: w.name,
        phone: w.phone,
        skills: w.skills,
        experience: w.experience,
        location: w.location,
        availability: w.availability,
        rating: w.rating,
        profilePic: w.profilePic,
        prices: w.prices,
        dailyRate: w.prices[0] ? w.prices[0].price : 500,
        hourlyRate: 75,
      });
    }

    // Also seed a demo contractor
    let contractorUser = await User.findOne({ email: 'abc.construction@smartcon.in' });
    if (!contractorUser) {
      contractorUser = await User.create({
        name: 'Amit Sharma',
        email: 'abc.construction@smartcon.in',
        phone: '+91 98980 12345',
        password: 'password123',
        role: 'contractor',
      });

      await Contractor.create({
        userId: contractorUser._id,
        name: contractorUser.name,
        phone: contractorUser.phone,
        companyName: 'ABC Construction',
        location: 'Nashik, Maharashtra',
        projects: ['Highway Bridge Extension', 'Green Valley Residency'],
      });
    }

    console.log(`✅ Successfully seeded 5 demo workers and 1 demo contractor.`);
  } catch (error) {
    console.error('Seeder error:', error);
  }
}

module.exports = { seedDefaultData };
