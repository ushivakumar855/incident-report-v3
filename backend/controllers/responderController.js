// =============================================
// Responder Controller
// =============================================

const db = require('../config/db');

// @desc    Get all responders
// @route   GET /api/responders
// @access  Public
exports.getAllResponders = async (req, res, next) => {
    try {
        console.log('👥 [RESPONDERS] Fetching all responders...');
        console.log('🔄 [JOIN + AGGREGATE] Combining responders with action counts using LEFT JOIN and GROUP BY...');
        
        const [responders] = await db.query(`
            SELECT 
                r.ResponderID,
                r.Name,
                r.Role,
                r.ContactInfo,
                r.Department,
                r.IsAvailable,
                r.TotalResolved,
                COUNT(a.ActionID) AS ActionCount,
                fn_GetResponderScore(r.ResponderID) AS PerformanceScore
            FROM responders r
            LEFT JOIN actionstaken a ON r.ResponderID = a.ResponderID
            GROUP BY r.ResponderID, r.Name, r.Role, r.ContactInfo, r.Department, r.IsAvailable, r.TotalResolved
            ORDER BY r.Name
        `);
        
        console.log(`✅ [JOIN + AGGREGATE] Retrieved ${responders.length} responders with action counts`);
        console.log(`🔧 [FUNCTION CALL] fn_GetResponderScore() calculated for each responder`);
        console.log(`📊 [PERFORMANCE SCORES] Responders ranked by score:`);
        responders.forEach(r => {
            console.log(`   • ${r.Name} (${r.Role}): ${r.PerformanceScore}%`);
        });
        
        res.status(200).json({
            status: 'success',
            results: responders.length,
            data: responders
        });
    } catch (error) {
        console.error('❌ [ERROR] Error in getAllResponders:', error);
        next(error);
    }
};

// @desc    Get responder by ID
// @route   GET /api/responders/:id
// @access  Public
exports.getResponderById = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`🔍 [RESPONDER] Fetching responder #${id}...`);
        
        const [responders] = await db.query(`
            SELECT 
                r.*,
                fn_GetResponderScore(r.ResponderID) AS PerformanceScore
            FROM responders r
            WHERE r.ResponderID = ?
        `, [id]);
        
        if (responders.length === 0) {
            console.log(`❌ [NOT FOUND] Responder #${id} not found`);
            return res.status(404).json({
                status: 'error',
                message: 'Responder not found'
            });
        }
        
        console.log(`✅ [FOUND] Retrieved responder #${id}`);
        console.log(`🔧 [FUNCTION CALL] fn_GetResponderScore() = ${responders[0].PerformanceScore}%`);
        
        res.status(200).json({
            status: 'success',
            data: responders[0]
        });
    } catch (error) {
        console.error('❌ [ERROR] Error in getResponderById:', error);
        next(error);
    }
};

// @desc    Create new responder
// @route   POST /api/responders
// @access  Protected (Admin)
exports.createResponder = async (req, res, next) => {
    try {
        console.log('📝 [RESPONDER] Creating new responder...');
        const { name, role, contactInfo, department } = req.body;
        
        if (!name || !role || !contactInfo) {
            console.log('❌ [VALIDATION] Missing required fields');
            return res.status(400).json({
                status: 'error',
                message: 'Name, Role, and ContactInfo are required'
            });
        }
        
        const [result] = await db.query(`
            INSERT INTO responders (Name, Role, ContactInfo, Department, IsAvailable)
            VALUES (?, ?, ?, ?, TRUE)
        `, [name, role, contactInfo, department || null]);
        
        console.log(`✅ [CREATED] New responder ID: ${result.insertId}`);
        
        const [newResponder] = await db.query(
            'SELECT * FROM responders WHERE ResponderID = ?',
            [result.insertId]
        );
        
        res.status(201).json({
            status: 'success',
            message: 'Responder created successfully',
            data: newResponder[0]
        });
    } catch (error) {
        console.error('❌ [ERROR] Error in createResponder:', error);
        next(error);
    }
};

// @desc    Update responder
// @route   PUT /api/responders/:id
// @access  Protected (Admin)
exports.updateResponder = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`📝 [RESPONDER] Updating responder #${id}...`);
        
        const { name, role, contactInfo, department, isAvailable } = req.body;
        
        // Check if responder exists
        const [existing] = await db.query(
            'SELECT ResponderID FROM responders WHERE ResponderID = ?',
            [id]
        );
        
        if (existing.length === 0) {
            console.log(`❌ [NOT FOUND] Responder #${id} not found`);
            return res.status(404).json({
                status: 'error',
                message: 'Responder not found'
            });
        }
        
        // Build update query dynamically
        const updates = [];
        const values = [];
        
        if (name !== undefined) {
            updates.push('Name = ?');
            values.push(name);
        }
        if (role !== undefined) {
            updates.push('Role = ?');
            values.push(role);
        }
        if (contactInfo !== undefined) {
            updates.push('ContactInfo = ?');
            values.push(contactInfo);
        }
        if (department !== undefined) {
            updates.push('Department = ?');
            values.push(department);
        }
        if (isAvailable !== undefined) {
            updates.push('IsAvailable = ?');
            values.push(isAvailable);
        }
        
        if (updates.length === 0) {
            console.log('❌ [VALIDATION] No fields to update');
            return res.status(400).json({
                status: 'error',
                message: 'No fields to update'
            });
        }
        
        values.push(id);
        
        await db.query(
            `UPDATE responders SET ${updates.join(', ')} WHERE ResponderID = ?`,
            values
        );
        
        console.log(`✅ [UPDATED] Responder #${id} updated successfully`);
        
        const [updatedResponder] = await db.query(
            'SELECT * FROM responders WHERE ResponderID = ?',
            [id]
        );
        
        res.status(200).json({
            status: 'success',
            message: 'Responder updated successfully',
            data: updatedResponder[0]
        });
    } catch (error) {
        console.error('❌ [ERROR] Error in updateResponder:', error);
        next(error);
    }
};

// @desc    Delete responder
// @route   DELETE /api/responders/:id
// @access  Protected (Admin)
exports.deleteResponder = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`🗑️ [RESPONDER] Deleting responder #${id}...`);
        
        // Check if responder exists
        const [existing] = await db.query(
            'SELECT ResponderID FROM responders WHERE ResponderID = ?',
            [id]
        );
        
        if (existing.length === 0) {
            console.log(`❌ [NOT FOUND] Responder #${id} not found`);
            return res.status(404).json({
                status: 'error',
                message: 'Responder not found'
            });
        }
        
        await db.query('DELETE FROM responders WHERE ResponderID = ?', [id]);
        
        console.log(`✅ [DELETED] Responder #${id} deleted successfully`);
        
        res.status(200).json({
            status: 'success',
            message: 'Responder deleted successfully'
        });
    } catch (error) {
        console.error('❌ [ERROR] Error in deleteResponder:', error);
        next(error);
    }
};