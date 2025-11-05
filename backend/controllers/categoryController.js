// =============================================
// Category Controller
// =============================================

const db = require('../config/db');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getAllCategories = async (req, res, next) => {
    try {
        const [categories] = await db.query(`
            SELECT 
                c.*,
                COUNT(r.ReportID) AS ReportCount
            FROM categories c
            LEFT JOIN reports r ON c.CategoryID = r.CategoryID
            GROUP BY c.CategoryID
            ORDER BY c.Name
        `);
        
        res.status(200).json({
            status: 'success',
            results: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error in getAllCategories:', error);
        next(error);
    }
};

// @desc    Get category by ID
// @route   GET /api/categories/:id
// @access  Public
exports.getCategoryById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const [categories] = await db.query(`
            SELECT * FROM categories WHERE CategoryID = ?
        `, [id]);
        
        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Category not found'
            });
        }
        
        res.status(200).json({
            status: 'success',
            data: categories[0]
        });
    } catch (error) {
        console.error('Error in getCategoryById:', error);
        next(error);
    }
};

// @desc    Create new category
// @route   POST /api/categories
// @access  Protected (Admin)
exports.createCategory = async (req, res, next) => {
    try {
        const { name, role, contactInfo, description } = req.body;
        
        if (!name || !role) {
            return res.status(400).json({
                status: 'error',
                message: 'Name and Role are required'
            });
        }
        
        const [result] = await db.query(`
            INSERT INTO categories (Name, Role, ContactInfo, Description)
            VALUES (?, ?, ?, ?)
        `, [name, role, contactInfo, description || null]);
        
        const [newCategory] = await db.query(
            'SELECT * FROM categories WHERE CategoryID = ?',
            [result.insertId]
        );
        
        res.status(201).json({
            status: 'success',
            message: 'Category created successfully',
            data: newCategory[0]
        });
    } catch (error) {
        console.error('Error in createCategory:', error);
        next(error);
    }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Protected (Responder)
exports.updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, role, contactInfo, description } = req.body;
        
        if (!name || !role) {
            return res.status(400).json({
                status: 'error',
                message: 'Name and Role are required'
            });
        }
        
        // Check if category exists
        const [categories] = await db.query(
            'SELECT * FROM categories WHERE CategoryID = ?',
            [id]
        );
        
        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Category not found'
            });
        }
        
        await db.query(`
            UPDATE categories 
            SET Name = ?, Role = ?, ContactInfo = ?, Description = ?
            WHERE CategoryID = ?
        `, [name, role, contactInfo, description || null, id]);
        
        const [updatedCategory] = await db.query(
            'SELECT * FROM categories WHERE CategoryID = ?',
            [id]
        );
        
        res.status(200).json({
            status: 'success',
            message: 'Category updated successfully',
            data: updatedCategory[0]
        });
    } catch (error) {
        console.error('Error in updateCategory:', error);
        next(error);
    }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Protected (Responder)
exports.deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        // Check if category exists
        const [categories] = await db.query(
            'SELECT * FROM categories WHERE CategoryID = ?',
            [id]
        );
        
        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Category not found'
            });
        }
        
        // Check if there are reports associated with this category
        const [reports] = await db.query(
            'SELECT COUNT(*) as count FROM reports WHERE CategoryID = ?',
            [id]
        );
        
        if (reports[0].count > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot delete category with associated reports'
            });
        }
        
        await db.query('DELETE FROM categories WHERE CategoryID = ?', [id]);
        
        res.status(200).json({
            status: 'success',
            message: 'Category deleted successfully'
        });
    } catch (error) {
        console.error('Error in deleteCategory:', error);
        next(error);
    }
};