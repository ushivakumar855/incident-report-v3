// =============================================
// Responder Management Component - Full CRUD
// Author: ushivakumar855
// Date: 2025-11-06
// =============================================

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Table,
    Button,
    Form,
    Modal,
    Alert,
    Badge,
    InputGroup,
    Spinner
} from 'react-bootstrap';
import { responderAPI } from '../services/api';
import { handleAPIError, formatDate } from '../utils/helpers';
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaCheck,
    FaToggleOn,
    FaToggleOff
} from 'react-icons/fa';

// Constants
const MAX_FIELD_LENGTH = 100;
const SUCCESS_MESSAGE_TIMEOUT = 3000;

const ResponderManagement = () => {
    // State management
    const [responders, setResponders] = useState([]);
    const [filteredResponders, setFilteredResponders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const successTimeoutRef = useRef(null);

    // Form states
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedResponder, setSelectedResponder] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        role: '',
        contactInfo: '',
        department: '',
        isAvailable: true
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterAvailability, setFilterAvailability] = useState('');
    const [sortField, setSortField] = useState('Name');
    const [sortOrder, setSortOrder] = useState('asc');

    // Load responders on mount
    useEffect(() => {
        fetchResponders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Fetch all responders
    const fetchResponders = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await responderAPI.getAll();
            setResponders(response.data.data);
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setLoading(false);
        }
    };

    // Apply search and filters
    const applyFilters = useCallback(() => {
        let filtered = [...responders];

        // Search filter
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            filtered = filtered.filter(
                r =>
                    r.Name.toLowerCase().includes(search) ||
                    r.Role.toLowerCase().includes(search) ||
                    (r.Department && r.Department.toLowerCase().includes(search)) ||
                    (r.ContactInfo && r.ContactInfo.toLowerCase().includes(search))
            );
        }

        // Role filter
        if (filterRole) {
            filtered = filtered.filter(r => r.Role === filterRole);
        }

        // Department filter
        if (filterDepartment) {
            filtered = filtered.filter(r => r.Department === filterDepartment);
        }

        // Availability filter
        if (filterAvailability) {
            const isAvailable = filterAvailability === 'available';
            filtered = filtered.filter(r => r.IsAvailable === isAvailable);
        }

        // Sort
        filtered.sort((a, b) => {
            let aVal = a[sortField];
            let bVal = b[sortField];

            // Handle null values
            if (aVal === null) aVal = '';
            if (bVal === null) bVal = '';

            // Convert to string for comparison
            aVal = String(aVal).toLowerCase();
            bVal = String(bVal).toLowerCase();

            if (sortOrder === 'asc') {
                return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
            } else {
                return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
            }
        });

        setFilteredResponders(filtered);
    }, [responders, searchTerm, filterRole, filterDepartment, filterAvailability, sortField, sortOrder]);

    // Apply filters when responders or filters change
    useEffect(() => {
        applyFilters();
    }, [applyFilters]);

    // Helper to set success message with automatic timeout
    const setSuccessMessage = (message) => {
        // Clear previous timeout if exists
        if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current);
        }
        setSuccess(message);
        successTimeoutRef.current = setTimeout(() => {
            setSuccess(null);
        }, SUCCESS_MESSAGE_TIMEOUT);
    };

    // Get unique roles for filter dropdown
    const getUniqueRoles = () => {
        return [...new Set(responders.map(r => r.Role))].sort();
    };

    // Get unique departments for filter dropdown
    const getUniqueDepartments = () => {
        return [...new Set(responders.map(r => r.Department).filter(d => d))].sort();
    };

    // Handle form input change
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        // Clear error for this field
        if (formErrors[name]) {
            setFormErrors({
                ...formErrors,
                [name]: null
            });
        }
    };

    // Validate form
    const validateForm = () => {
        const errors = {};

        if (!formData.name || formData.name.trim() === '') {
            errors.name = 'Name is required';
        } else if (formData.name.length > MAX_FIELD_LENGTH) {
            errors.name = `Name must be ${MAX_FIELD_LENGTH} characters or less`;
        }

        if (!formData.role || formData.role.trim() === '') {
            errors.role = 'Role is required';
        } else if (formData.role.length > MAX_FIELD_LENGTH) {
            errors.role = `Role must be ${MAX_FIELD_LENGTH} characters or less`;
        }

        if (formData.contactInfo && formData.contactInfo.length > MAX_FIELD_LENGTH) {
            errors.contactInfo = `Contact info must be ${MAX_FIELD_LENGTH} characters or less`;
        }

        if (formData.department && formData.department.length > MAX_FIELD_LENGTH) {
            errors.department = `Department must be ${MAX_FIELD_LENGTH} characters or less`;
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Handle create responder
    const handleCreate = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        setError(null);
        try {
            await responderAPI.create(formData);
            setShowCreateModal(false);
            resetForm();
            await fetchResponders();
            setSuccessMessage('Responder created successfully');
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setSubmitting(false);
        }
    };

    // Handle edit responder
    const handleEdit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        setError(null);
        try {
            await responderAPI.update(selectedResponder.ResponderID, formData);
            setShowEditModal(false);
            setSelectedResponder(null);
            resetForm();
            await fetchResponders();
            setSuccessMessage('Responder updated successfully');
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setSubmitting(false);
        }
    };

    // Handle delete responder
    const handleDelete = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await responderAPI.delete(selectedResponder.ResponderID);
            setShowDeleteModal(false);
            setSelectedResponder(null);
            await fetchResponders();
            setSuccessMessage('Responder deleted successfully');
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setSubmitting(false);
        }
    };

    // Handle availability toggle
    const handleToggleAvailability = async (responder) => {
        try {
            await responderAPI.update(responder.ResponderID, {
                isAvailable: !responder.IsAvailable
            });
            await fetchResponders();
            setSuccessMessage('Availability updated successfully');
        } catch (err) {
            setError(handleAPIError(err));
        }
    };

    // Open create modal
    const openCreateModal = () => {
        resetForm();
        setShowCreateModal(true);
    };

    // Open edit modal
    const openEditModal = (responder) => {
        setSelectedResponder(responder);
        setFormData({
            name: responder.Name,
            role: responder.Role,
            contactInfo: responder.ContactInfo || '',
            department: responder.Department || '',
            isAvailable: responder.IsAvailable
        });
        setShowEditModal(true);
    };

    // Open delete modal
    const openDeleteModal = (responder) => {
        setSelectedResponder(responder);
        setShowDeleteModal(true);
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            role: '',
            contactInfo: '',
            department: '',
            isAvailable: true
        });
        setFormErrors({});
    };

    // Handle sort
    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    // Clear all filters
    const clearFilters = () => {
        setSearchTerm('');
        setFilterRole('');
        setFilterDepartment('');
        setFilterAvailability('');
    };

    return (
        <Container fluid className="my-4">
            {/* Alert Messages */}
            {error && (
                <Alert variant="danger" onClose={() => setError(null)} dismissible>
                    {error}
                </Alert>
            )}
            {success && (
                <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
                    {success}
                </Alert>
            )}

            {/* Header */}
            <Row className="mb-4">
                <Col>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h3>👥 Responder Management</h3>
                            <p className="text-muted mb-0">
                                Create, view, update, and manage responders
                            </p>
                        </div>
                        <Button
                            variant="primary"
                            onClick={openCreateModal}
                            className="d-flex align-items-center gap-2"
                        >
                            <FaPlus /> Add New Responder
                        </Button>
                    </div>
                </Col>
            </Row>

            {/* Search and Filters */}
            <Card className="shadow-sm mb-4">
                <Card.Body>
                    <Row className="g-3">
                        <Col md={3}>
                            <InputGroup>
                                <InputGroup.Text>
                                    <FaSearch />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by name, role, department..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={2}>
                            <Form.Select
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                            >
                                <option value="">All Roles</option>
                                {getUniqueRoles().map(role => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col md={2}>
                            <Form.Select
                                value={filterDepartment}
                                onChange={(e) => setFilterDepartment(e.target.value)}
                            >
                                <option value="">All Departments</option>
                                {getUniqueDepartments().map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col md={2}>
                            <Form.Select
                                value={filterAvailability}
                                onChange={(e) => setFilterAvailability(e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value="available">Available</option>
                                <option value="unavailable">Unavailable</option>
                            </Form.Select>
                        </Col>
                        <Col md={2}>
                            <Form.Select
                                value={sortField}
                                onChange={(e) => setSortField(e.target.value)}
                            >
                                <option value="Name">Name</option>
                                <option value="Role">Role</option>
                                <option value="Department">Department</option>
                                <option value="IsAvailable">Availability</option>
                                <option value="CreatedAt">Created Date</option>
                            </Form.Select>
                        </Col>
                        <Col md={1}>
                            <Button
                                variant="outline-secondary"
                                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                            >
                                {sortOrder === 'asc' ? '↑' : '↓'}
                            </Button>
                        </Col>
                    </Row>
                    {(searchTerm || filterRole || filterDepartment || filterAvailability) && (
                        <Row className="mt-2">
                            <Col>
                                <Button
                                    variant="link"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="text-decoration-none"
                                >
                                    Clear all filters
                                </Button>
                            </Col>
                        </Row>
                    )}
                </Card.Body>
            </Card>

            {/* Responders Table */}
            <Card className="shadow-sm">
                <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0">
                        Responders List ({filteredResponders.length} of {responders.length})
                    </h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-3">Loading responders...</p>
                        </div>
                    ) : filteredResponders.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted mb-0">
                                {responders.length === 0
                                    ? 'No responders found. Click "Add New Responder" to create one.'
                                    : 'No responders match the current filters.'}
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover className="mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('ResponderID')}
                                        >
                                            ID {sortField === 'ResponderID' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('Name')}
                                        >
                                            Name {sortField === 'Name' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('Role')}
                                        >
                                            Role {sortField === 'Role' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th>Contact Info</th>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('Department')}
                                        >
                                            Department {sortField === 'Department' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('IsAvailable')}
                                        >
                                            Status {sortField === 'IsAvailable' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleSort('CreatedAt')}
                                        >
                                            Created {sortField === 'CreatedAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredResponders.map(responder => (
                                        <tr key={responder.ResponderID}>
                                            <td><strong>#{responder.ResponderID}</strong></td>
                                            <td>{responder.Name}</td>
                                            <td>
                                                <Badge bg="secondary">{responder.Role}</Badge>
                                            </td>
                                            <td>{responder.ContactInfo || '-'}</td>
                                            <td>{responder.Department || '-'}</td>
                                            <td>
                                                <Button
                                                    variant={responder.IsAvailable ? 'success' : 'secondary'}
                                                    size="sm"
                                                    onClick={() => handleToggleAvailability(responder)}
                                                    className="d-flex align-items-center gap-1"
                                                    style={{ minWidth: '120px' }}
                                                >
                                                    {responder.IsAvailable ? (
                                                        <>
                                                            <FaToggleOn /> Available
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FaToggleOff /> Unavailable
                                                        </>
                                                    )}
                                                </Button>
                                            </td>
                                            <td>
                                                <small>{formatDate(responder.CreatedAt)}</small>
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2 justify-content-center">
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        onClick={() => openEditModal(responder)}
                                                        title="Edit"
                                                    >
                                                        <FaEdit />
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => openDeleteModal(responder)}
                                                        title="Delete"
                                                    >
                                                        <FaTrash />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </Card.Body>
            </Card>

            {/* Create Modal */}
            <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Add New Responder</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleCreate}>
                    <Modal.Body>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Name <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.name}
                                        placeholder="Enter responder name"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.name}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Role <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.role}
                                        placeholder="Enter role"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.role}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Contact Info</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="contactInfo"
                                        value={formData.contactInfo}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.contactInfo}
                                        placeholder="Enter contact info"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.contactInfo}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Department</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.department}
                                        placeholder="Enter department"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.department}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Check
                                        type="checkbox"
                                        name="isAvailable"
                                        label="Available"
                                        checked={formData.isAvailable}
                                        onChange={handleInputChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={() => setShowCreateModal(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={submitting}
                            className="d-flex align-items-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <Spinner animation="border" size="sm" /> Creating...
                                </>
                            ) : (
                                <>
                                    <FaCheck /> Create Responder
                                </>
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Edit Modal */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Edit Responder</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleEdit}>
                    <Modal.Body>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Name <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.name}
                                        placeholder="Enter responder name"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.name}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Role <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.role}
                                        placeholder="Enter role"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.role}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Contact Info</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="contactInfo"
                                        value={formData.contactInfo}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.contactInfo}
                                        placeholder="Enter contact info"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.contactInfo}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Department</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleInputChange}
                                        isInvalid={!!formErrors.department}
                                        placeholder="Enter department"
                                        maxLength={MAX_FIELD_LENGTH}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formErrors.department}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Check
                                        type="checkbox"
                                        name="isAvailable"
                                        label="Available"
                                        checked={formData.isAvailable}
                                        onChange={handleInputChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={() => setShowEditModal(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={submitting}
                            className="d-flex align-items-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <Spinner animation="border" size="sm" /> Updating...
                                </>
                            ) : (
                                <>
                                    <FaCheck /> Save Changes
                                </>
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedResponder && (
                        <p>
                            Are you sure you want to delete responder{' '}
                            <strong>{selectedResponder.Name}</strong> ({selectedResponder.Role})?
                            This action cannot be undone.
                        </p>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowDeleteModal(false)}
                        disabled={submitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleDelete}
                        disabled={submitting}
                        className="d-flex align-items-center gap-2"
                    >
                        {submitting ? (
                            <>
                                <Spinner animation="border" size="sm" /> Deleting...
                            </>
                        ) : (
                            <>
                                <FaTrash /> Delete Responder
                            </>
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default ResponderManagement;
