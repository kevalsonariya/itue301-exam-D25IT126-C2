const EventEmitter = require('events');

class AppointmentEmitter extends EventEmitter {}

// Export a single shared instance
module.exports = new AppointmentEmitter();
