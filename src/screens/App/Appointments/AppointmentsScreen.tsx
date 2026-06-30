import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Ionicons } from '@expo/vector-icons';
import { shallowEqual } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

import AppLayout from '../../../layouts/AppLayout';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import InputBox from '../../../component/Input';
import { Button } from '../../../component/Button';
import CustomCard from '../../../component/Card/customcard';
import Dropdown from '../../../component/DropDown';
import CalendarPicker from '../../../component/Calander';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { appointmentList, appointmentOverview } from '../../../store/slices/appointmentSlice';
import { AppointmentApiResponse, AppointmentOverviewResponse, Appointment } from '../../../types/AppointmentType';
import { rootConstants } from '../../../globalConstants/rootConstants';
import { apiHandler } from '../../../services/apiHandler';

// Types for API responses
interface VisaApplication {
  id: string;
  country: string;
  visaType: string;
  submittedDate: string;
  status: string;
}

interface AssignedStaff {
  userId: string;
  fullName: string;
  workSchedule: string;
}

interface DropdownOption {
  label: string;
  value: string;
}

interface TimeSlot {
  startTime: string; // "09:00"
  endTime: string;   // "10:00"
  label: string;     // "9:00 AM - 10:00 AM"
  value: string;     // "09:00:00"
  isReserved: boolean;
}

const quickActions = {
  title: 'Want to view your application?',
  cta: 'Visit',
};

type TabKey = 'current' | 'past';

interface AppointmentItem {
  id: string;
  destination: string;
  reference: string;
  date: string;
  location: string;
  type: string;
  status: string;
}

const AppointmentsScreen = () => {
  const { isDarkMode } = useTheme();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const styles = useMemo(() => getStyles(theme), [theme]);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<TabKey>('current');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<DropdownOption | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<DropdownOption | null>(null);
  const [selectedDate, setSelectedDate] = useState('');

  // API data state
  const [applications, setApplications] = useState<VisaApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [staffList, setStaffList] = useState<AssignedStaff[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Time slot state
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [reservedTimeSlots, setReservedTimeSlots] = useState<string[]>([]);
  const [timeSlotsLoading, setTimeSlotsLoading] = useState(false);

  // Pull-to-refresh state
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleAppointmentClick = (appointmentId: string) => {
    (navigation as any).navigate('AppointmentDetail', { appointmentId });
  };

  // Fetch applications for dropdown
  const fetchApplications = useCallback(async () => {
    setApplicationsLoading(true);
    try {
      const response = await apiHandler.getRequest(
        `${rootConstants.VISA_APPLICATION_URL}/me?page=1&limit=1000`
      );
      if (response?.data) {
        setApplications(response.data);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  // Fetch assigned staff for selected application
  const fetchAssignedStaff = useCallback(async (applicationId: string) => {
    setStaffLoading(true);
    setStaffList([]);
    setSelectedStaff(null);
    try {
      const response = await apiHandler.getRequest(
        `${rootConstants.TEST_URL}/staff-profile/visa-application/${applicationId}/assinged-staffs`
      );
      if (response?.data) {
        setStaffList(response.data);
      }
    } catch (error) {
      console.error('Error fetching assigned staff:', error);
    } finally {
      setStaffLoading(false);
    }
  }, []);

  // Parse work schedule string (e.g., "9-05" or "9-17") to start and end hours
  const parseWorkSchedule = (schedule: string): { startHour: number; endHour: number } => {
    const parts = schedule.split('-');
    if (parts.length !== 2) {
      return { startHour: 9, endHour: 17 }; // Default 9 AM to 5 PM
    }
    
    let startHour = parseInt(parts[0], 10);
    let endHour = parseInt(parts[1], 10);
    
    // Handle cases like "05" meaning 5 PM (17:00)
    if (endHour <= 12 && endHour < startHour) {
      endHour += 12; // Convert to 24-hour format
    }
    
    return { startHour, endHour };
  };

  // Format hour to 12-hour format with AM/PM
  const formatHourTo12 = (hour: number): string => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  // Generate 1-hour time slots based on work schedule
  const generateTimeSlots = useCallback((workSchedule: string, reserved: string[]): TimeSlot[] => {
    const { startHour, endHour } = parseWorkSchedule(workSchedule);
    const slots: TimeSlot[] = [];

    for (let hour = startHour; hour < endHour; hour++) {
      const startTime = `${String(hour).padStart(2, '0')}:00`;
      const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
      const value = `${startTime}:00`; // Format: "09:00:00"
      
      // Check if this slot is reserved
      const isReserved = reserved.some((reservedTime) => {
        const reservedHour = parseInt(reservedTime.split(':')[0], 10);
        return reservedHour === hour;
      });

      slots.push({
        startTime,
        endTime,
        label: `${formatHourTo12(hour)} - ${formatHourTo12(hour + 1)}`,
        value,
        isReserved,
      });
    }

    return slots;
  }, []);

  // Fetch reserved time slots for a staff member on a specific date
  const fetchReservedTimeSlots = useCallback(async (staffId: string, date: string) => {
    setTimeSlotsLoading(true);
    try {
      const response = await apiHandler.getRequest(
        `${rootConstants.TEST_URL}/visa/appointment/reserved-time-slot/${staffId}?date=${date}`
      );
      if (response?.data) {
        setReservedTimeSlots(response.data);
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Error fetching reserved time slots:', error);
      return [];
    } finally {
      setTimeSlotsLoading(false);
    }
  }, []);

  // Handle application selection
  const handleApplicationSelect = (option: DropdownOption) => {
    setSelectedApplication(option);
    setSelectedStaff(null);
    setSelectedTimeSlot(null);
    setTimeSlots([]);
    fetchAssignedStaff(option.value);
  };

  // Handle staff selection
  const handleStaffSelect = (option: DropdownOption) => {
    setSelectedStaff(option);
    setSelectedTimeSlot(null);
    
    // If date is already selected, generate time slots
    if (selectedDate) {
      const staff = staffList.find((s) => s.userId === option.value);
      if (staff) {
        fetchReservedTimeSlots(option.value, selectedDate).then((reserved) => {
          const slots = generateTimeSlots(staff.workSchedule, reserved);
          setTimeSlots(slots);
        });
      }
    }
  };

  // Handle date selection
  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTimeSlot(null);
    
    // If staff is already selected, generate time slots
    if (selectedStaff) {
      const staff = staffList.find((s) => s.userId === selectedStaff.value);
      if (staff) {
        fetchReservedTimeSlots(selectedStaff.value, date).then((reserved) => {
          const slots = generateTimeSlots(staff.workSchedule, reserved);
          setTimeSlots(slots);
        });
      }
    }
  };

  // Open modal and fetch applications
  const handleOpenModal = () => {
    setIsModalVisible(true);
    fetchApplications();
  };

  // Close modal and reset state
  const handleCloseModal = () => {
    setIsModalVisible(false);
    setSelectedApplication(null);
    setSelectedStaff(null);
    setSelectedDate('');
    setSelectedTimeSlot(null);
    setTimeSlots([]);
    setReservedTimeSlots([]);
    setApplications([]);
    setStaffList([]);
  };

  // Handle form submission
  const handleSubmitAppointment = async () => {
    if (!selectedApplication || !selectedDate) {
      return;
    }

    // If staff is selected, time slot is required
    if (selectedStaff && !selectedTimeSlot) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Format appointment date as ISO string
      const appointmentDateISO = new Date(selectedDate).toISOString();
      
      // Format appointment time as "HH:mm" (remove seconds if present)
      const formattedTime = selectedTimeSlot 
        ? selectedTimeSlot.substring(0, 5) // Convert "09:00:00" to "09:00"
        : null;

      const payload = {
        visaApplication: selectedApplication.value,
        assignedStaff: selectedStaff?.value || null,
        appointmentDate: appointmentDateISO,
        appointmentTime: formattedTime,
      };

      await apiHandler.postRequest(
        `${rootConstants.APPOINTMENT_URL}`,
        payload
      );

      // Refresh appointments list
      dispatch(appointmentList());
      dispatch(appointmentOverview());
      handleCloseModal();
    } catch (error) {
      console.error('Error creating appointment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Convert applications to dropdown options
  const applicationOptions: DropdownOption[] = applications.map((app) => ({
    label: `${app.id.substring(0, 6).toUpperCase()} - ${app.visaType}\n${app.country}`,
    value: app.id,
  }));

  // Convert staff list to dropdown options
  const staffOptions: DropdownOption[] = staffList.map((staff) => ({
    label: `${staff.fullName} (${staff.workSchedule})`,
    value: staff.userId,
  }));

  // Fetch data from Redux store
  const [appointmentsData, appointmentsLoading, overviewData, overviewLoading] = useAppSelector(
    (state) => [
      state.appointment.appointmentListData,
      state.appointment.appointmentListLoading,
      state.appointment.appointmentOverviewData,
      state.appointment.appointmentOverviewLoading,
    ],
    shallowEqual
  );

  // Load all appointment data
  const loadAppointmentsData = useCallback(async () => {
    await Promise.all([
      dispatch(appointmentList()),
      dispatch(appointmentOverview()),
    ]);
  }, [dispatch]);

  // Fetch appointments and overview on component mount
  useEffect(() => {
    loadAppointmentsData();
  }, [loadAppointmentsData]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadAppointmentsData();
    setIsRefreshing(false);
  }, [loadAppointmentsData]);

  // Type the appointments data
  const apiData = appointmentsData as unknown as AppointmentApiResponse;
  const apiAppointments: Appointment[] = apiData?.data || [];

  // Type the overview data
  const overviewApiData = overviewData as unknown as AppointmentOverviewResponse;
  const overviewStats = overviewApiData?.data;

  // Utility function to format date and time
  const formatDateTime = (dateTime: { date: string; time: string }) => {
    // Parse date string like "Thu Dec 11 2025"
    const dateObj = new Date(dateTime.date);
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    const formattedDate = `${day}/${month}/${year}`;
    // Format time to match design: "10:00 AM - 30/10/2019"
    const timeFormatted = dateTime.time.replace(/\s+/g, ' ').trim();
    return `${timeFormatted} - ${formattedDate}`;
  };

  // Map API appointments to UI format
  const appointmentItems: AppointmentItem[] = apiAppointments.map((appointment) => {
    // Extract destination from appointment string (e.g., "United States of America Tourist Visitor (B-2)")
    // Try to extract country name before "Tourist" or "Visitor" keywords
    const appointmentText = appointment.appointment;
    const touristIndex = appointmentText.indexOf('Tourist');
    const visitorIndex = appointmentText.indexOf('Visitor');
    const keywordIndex = touristIndex > -1 ? touristIndex : (visitorIndex > -1 ? visitorIndex : -1);
    const destination = keywordIndex > -1 
      ? appointmentText.substring(0, keywordIndex).trim() 
      : appointmentText;
    
    // Extract visa type (content in parentheses, e.g., "B-2")
    const visaTypeMatch = appointmentText.match(/\(([^)]+)\)/);
    const visaType = visaTypeMatch ? visaTypeMatch[1] : appointmentText;

    // Map API status to UI status
    const mapStatusToUI = (status: string): string => {
      switch (status.toUpperCase()) {
        case 'PENDING':
          return 'Pending';
        case 'COMPLETED':
        case 'COMPLETE':
          return 'Complete';
        case 'CANCELLED':
        case 'CANCELED':
          return 'Cancelled';
        default:
          return status;
      }
    };

    // Format reference ID (use first 2 chars and last 6 chars of UUID for better format)
    const refId = appointment.id.replace(/-/g, '').toUpperCase();
    const reference = refId.length >= 8 
      ? `${refId.substring(0, 2)}-${refId.substring(2, 8)}`
      : refId.substring(0, 8);

    return {
      id: appointment.id,
      destination: destination,
      reference: reference,
      date: formatDateTime(appointment.dateTime),
      location: appointment.location,
      type: visaType,
      status: mapStatusToUI(appointment.status),
    };
  });

  // Simple status color mapping (same idea as ApplicationDetails)
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Complete':
        return isDarkMode ? '#4ADE80' : '#34C759';
      case 'Cancelled':
        return isDarkMode ? '#FF6B6B' : '#FF3B30';
      case 'Pending':
        return theme.primary || '#007AFF';
      default:
        return theme.text;
    }
  };

  // Get counts from overview data or calculate from appointments
  const totalAppointments = overviewStats 
    ? (overviewStats.pendingAppointments + overviewStats.completedAppointments + overviewStats.cancelledAppointments)
    : apiAppointments.length;
  const pendingCount = overviewStats?.pendingAppointments ?? appointmentItems.filter((a) => a.status === 'Pending').length;
  const completedCount = overviewStats?.completedAppointments ?? appointmentItems.filter((a) => a.status === 'Complete').length;
  const cancelledCount = overviewStats?.cancelledAppointments ?? appointmentItems.filter((a) => a.status === 'Cancelled').length;

  // Filter list by tab + search (mirrors ApplicationDetails pattern)
  const filteredAppointments = appointmentItems.filter((item) => {
    const matchesTab =
      activeTab === 'current'
        ? item.status !== 'Cancelled' && item.status !== 'Complete'
        : item.status === 'Cancelled' || item.status === 'Complete';
    const matchesSearch =
      item.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const renderAppointmentItem = ({ item }: { item: AppointmentItem }) => (
    <TouchableOpacity 
      style={styles.applicationCard}
      onPress={() => handleAppointmentClick(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        {/* Left Column */}
        <View style={styles.leftColumn}>
        <Text style={styles.countryName}>{item.destination}</Text>
          <Text style={styles.referenceId}>{item.reference}</Text>
        <Text style={[styles.statusBadge, { color: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>

        {/* Right Column */}
        <View style={styles.rightColumn}>
          <Text style={styles.dateTime}>{item.date}</Text>
          <Text style={styles.location}>{item.location}</Text>
          <Text style={styles.visaType}>{item.type}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleCreateAppointment = () => {
    handleOpenModal();
  };

  return (
    <AppLayout title="My Appointment">
      <View style={styles.mainContainer}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={theme.text}
            colors={[theme.text]}
          />
        }
      >
        {/* SUMMARY SECTION – SAME STRUCTURE AS APPLICATION DETAILS */}
        <View style={styles.summarySection}>
          {/* Full-width card (like Total Application) */}
          <CustomCard style={styles.fullWidthCard}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Upcoming Appointments</Text>
                <Text style={styles.cardNumber}>
                  {overviewLoading ? '...' : String(totalAppointments || 0).padStart(2, '0')}
                </Text>
                <Text style={styles.cardSubtitle}>all time appointments</Text>
              </View>
              <TouchableOpacity>
                <Icon name="more-vertical" size={20} color={theme.iconColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <View style={styles.appointmentPrompt}>
              <Icon name="volume-2" size={16} color={theme.iconColor} />
              <Text style={styles.promptText}>{quickActions.title}</Text>
              <Button
                title={quickActions.cta}
                onPress={() => (navigation as any).navigate('ApplicationDetails')}
                variant="black"
                style={styles.visitButton}
              />
            </View>
          </CustomCard>

          {/* Two half cards – same look as Pending / Approved summary */}
          <View style={styles.halfWidthCards}>
            <CustomCard style={styles.halfCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Pending</Text>
                  <Text style={styles.cardNumber}>
                    {overviewLoading ? '...' : String(pendingCount || 0)}
                  </Text>
                  <Text style={styles.cardSubtitle}>Pending Appointments</Text>
                </View>
                <TouchableOpacity>
                  <Icon name="more-vertical" size={20} color={theme.iconColor} />
                </TouchableOpacity>
              </View>
              <View
                style={[
                  styles.progressBar,
                  { backgroundColor: theme.primary },
                ]}
              />
            </CustomCard>

            <CustomCard style={styles.halfCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Completed</Text>
                  <Text style={styles.cardNumber}>
                    {overviewLoading ? '...' : String(completedCount || 0)}
                  </Text>
                  <Text style={styles.cardSubtitle}>Completed Appointments</Text>
                </View>
                <TouchableOpacity>
                  <Icon name="more-vertical" size={20} color={theme.iconColor} />
                </TouchableOpacity>
              </View>
              <View
                style={[
                  styles.progressBar,
                  { backgroundColor: isDarkMode ? '#4ADE80' : '#34C759' },
                ]}
              />
            </CustomCard>
          </View>
        </View>

        {/* SEARCH – SAME STYLE AS APPLICATION */}
        <View style={styles.searchSection}>
          <InputBox
            icon="search"
            placeholder="search your appointments..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            noShadow
          />
        </View>

        {/* TABS – PILL STYLE LIKE ALL/PENDING/APPROVED */}
        <View style={styles.filterSection}>
          {(['current', 'past'] as TabKey[]).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.filterTab,
                  isActive && styles.activeFilterTab,
                ]}
                onPress={() => setActiveTab(tab)}
              >
                <Text
                  style={[
                    styles.filterText,
                    isActive && styles.activeFilterText,
                  ]}
                >
                  {tab === 'current' ? 'Current Appointments' : 'Past Appointments'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* LIST SECTION – SAME STRUCTURE AS APPLICATION LIST */}
        <View style={styles.listSection}>
          <View style={styles.listHeader}>
            <View>
              <Text style={styles.listTitle}>Appointment History</Text>
              <Text style={styles.listSubtitle}>
                Your scheduled visa appointments and their current status.
              </Text>
            </View>
            <TouchableOpacity>
              <Icon name="filter" size={20} color={theme.iconColor} />
            </TouchableOpacity>
          </View>

          {appointmentsLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.primary} />
            </View>
          ) : (
          <FlatList
            data={filteredAppointments}
            renderItem={renderAppointmentItem}
              keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No appointments found</Text>
              </View>
            }
          />
          )}

          <View style={styles.paginationSection}>
            <Text style={styles.paginationText}>Rows per page:</Text>
            <TouchableOpacity style={styles.paginationDropdown}>
              <Text style={styles.paginationValue}>05</Text>
              <Icon name="chevron-down" size={16} color={theme.iconColor} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={handleCreateAppointment}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Create Appointment Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={handleCloseModal}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Appointment</Text>
              <TouchableOpacity
                onPress={handleCloseModal}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.7}
              >
                <Icon name="x" size={24} color={theme.iconColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalDivider} />

            {/* Form Content */}
            <ScrollView 
              style={styles.modalForm}
              showsVerticalScrollIndicator={false}
            >
              {/* Application Dropdown */}
              <Dropdown
                label="Select your application"
                placeholder="Choose an application"
                options={applicationOptions}
                selected={selectedApplication}
                onSelect={handleApplicationSelect}
                disabled={applicationsLoading}
                searchable
              />

              {applicationsLoading && (
                <View style={styles.inlineLoader}>
                  <ActivityIndicator size="small" color={theme.primary} />
                  <Text style={styles.loaderText}>Loading applications...</Text>
                </View>
              )}

              {/* Assigned Staff Dropdown */}
              <Dropdown
                label="Assigned Staff (optional)"
                placeholder="Choose a staff member"
                options={staffOptions}
                selected={selectedStaff}
                onSelect={handleStaffSelect}
                disabled={!selectedApplication || staffLoading}
                searchable
              />

              {staffLoading && (
                <View style={styles.inlineLoader}>
                  <ActivityIndicator size="small" color={theme.primary} />
                  <Text style={styles.loaderText}>Loading staff...</Text>
                </View>
              )}

              {/* Calendar Picker */}
              <View style={styles.calendarSection}>
                <Text style={styles.calendarLabel}>Appointment Date</Text>
                <CalendarPicker
                  placeholder="Select appointment date"
                  value={selectedDate}
                  onChange={handleDateSelect}
                  minimumDate={new Date()}
                />
              </View>

              {/* Time Slot Selection */}
              {selectedStaff && selectedDate && (
                <View style={styles.timeSlotsSection}>
                  <Text style={styles.timeSlotsLabel}>Select Time Slot</Text>
                  
                  {timeSlotsLoading ? (
                    <View style={styles.inlineLoader}>
                      <ActivityIndicator size="small" color={theme.primary} />
                      <Text style={styles.loaderText}>Loading available slots...</Text>
                    </View>
                  ) : timeSlots.length > 0 ? (
                    <View style={styles.timeSlotsGrid}>
                      {timeSlots.map((slot) => {
                        const isSelected = selectedTimeSlot === slot.value;
                        const isDisabled = slot.isReserved;
                        
                        return (
                          <TouchableOpacity
                            key={slot.value}
                            style={[
                              styles.timeSlotButton,
                              isSelected && styles.timeSlotButtonSelected,
                              isDisabled && styles.timeSlotButtonDisabled,
                            ]}
                            onPress={() => {
                              if (!isDisabled) {
                                setSelectedTimeSlot(slot.value);
                              }
                            }}
                            activeOpacity={isDisabled ? 1 : 0.7}
                            disabled={isDisabled}
                          >
                            <Text
                              style={[
                                styles.timeSlotText,
                                isSelected && styles.timeSlotTextSelected,
                                isDisabled && styles.timeSlotTextDisabled,
                              ]}
                            >
                              {slot.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ) : (
                    <View style={styles.noSlotsContainer}>
                      <Text style={styles.noSlotsText}>No time slots available</Text>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.modalFooter}>
              <View style={{ 
                opacity: (
                  !selectedApplication || 
                  !selectedDate || 
                  (selectedStaff && !selectedTimeSlot) || 
                  isSubmitting
                ) ? 0.5 : 1 
              }}>
                <Button
                  title={isSubmitting ? 'Creating...' : 'Create Appointment'}
                  onPress={() => {
                    const isValid = selectedApplication && 
                      selectedDate && 
                      (!selectedStaff || selectedTimeSlot) && 
                      !isSubmitting;
                    if (isValid) {
                      handleSubmitAppointment();
                    }
                  }}
                  variant="black"
                  style={styles.submitButton}
                />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      </View>
    </AppLayout>
  );
};

const getStyles = (theme: any) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      position: 'relative',
    },
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    fab: {
      position: 'absolute',
      bottom: 24,
      right: 20,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.primary || '#007AFF',
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 8,
    },
    summarySection: {
      marginBottom: 20,
    },
    fullWidthCard: {
      marginBottom: 12,
    },
    halfWidthCards: {
      flexDirection: 'row',
      gap: 12,
    },
    halfCard: {
      flex: 1,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    cardTitle: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.text,
      marginBottom: 4,
    },
    cardNumber: {
      fontSize: 32,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 4,
    },
    cardSubtitle: {
      fontSize: 12,
      color: theme.subtext,
    },
    divider: {
      height: 1,
      backgroundColor: theme.borderColor,
      marginVertical: 12,
    },
    appointmentPrompt: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    promptText: {
      flex: 1,
      fontSize: 14,
      color: theme.text,
    },
    visitButton: {
      height: 35,
      marginTop: 0,
      paddingHorizontal: 20,
    },
    progressBar: {
      height: 4,
      borderRadius: 2,
      marginTop: 8,
    },
    searchSection: {
      marginBottom: 16,
    },
    filterSection: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 20,
    },
    filterTab: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.inputBackground,
      borderWidth: 1,
      borderColor: theme.borderColor,
    },
    activeFilterTab: {
      backgroundColor: theme.text,
    },
    filterText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.text,
    },
    activeFilterText: {
      color: theme.background,
    },
    listSection: {
      marginBottom: 20,
    },
    listHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    listTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 4,
    },
    listSubtitle: {
      fontSize: 12,
      color: theme.subtext,
      width: 280,
    },
    applicationCard: {
      backgroundColor: theme.cardBackground,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    cardContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    leftColumn: {
      flex: 1,
    },
    rightColumn: {
      flex: 1,
      alignItems: 'flex-end',
    },
    countryName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
    },
    referenceId: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.subtext,
      marginBottom: 8,
    },
    statusBadge: {
      fontSize: 12,
      fontWeight: '600',
    },
    dateTime: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'right',
      marginBottom: 8,
    },
    location: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'right',
      marginBottom: 8,
    },
    visaType: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'right',
    },
    emptyState: {
      padding: 40,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: theme.subtext,
    },
    loadingContainer: {
      padding: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    paginationSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 16,
      paddingVertical: 12,
    },
    paginationText: {
      fontSize: 12,
      color: theme.subtext,
    },
    paginationDropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
      backgroundColor: theme.inputBackground,
    },
    paginationValue: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.text,
    },
    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      width: '100%',
      maxHeight: '80%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 10,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    modalDivider: {
      height: 1,
      backgroundColor: theme.borderColor,
      marginHorizontal: 20,
    },
    modalForm: {
      padding: 20,
    },
    inlineLoader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: -8,
      marginBottom: 16,
      paddingLeft: 4,
    },
    loaderText: {
      fontSize: 12,
      color: theme.subtext,
      marginLeft: 8,
    },
    calendarSection: {
      marginBottom: 16,
    },
    calendarLabel: {
      fontWeight: '500',
      fontSize: 14,
      color: theme.text,
      marginBottom: 8,
      marginLeft: 4,
    },
    // Time Slots Styles
    timeSlotsSection: {
      marginBottom: 16,
    },
    timeSlotsLabel: {
      fontWeight: '500',
      fontSize: 14,
      color: theme.text,
      marginBottom: 12,
      marginLeft: 4,
    },
    timeSlotsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    timeSlotButton: {
      width: '48%',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.borderColor,
      backgroundColor: theme.inputBackground,
      alignItems: 'center',
      justifyContent: 'center',
    },
    timeSlotButtonSelected: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '20',
    },
    timeSlotButtonDisabled: {
      opacity: 0.4,
      backgroundColor: theme.borderColor,
    },
    timeSlotText: {
      fontSize: 13,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'center',
    },
    timeSlotTextSelected: {
      color: theme.primary,
      fontWeight: '600',
    },
    timeSlotTextDisabled: {
      color: theme.subtext,
      textDecorationLine: 'line-through',
    },
    noSlotsContainer: {
      padding: 20,
      alignItems: 'center',
      backgroundColor: theme.inputBackground,
      borderRadius: 10,
    },
    noSlotsText: {
      fontSize: 14,
      color: theme.subtext,
    },
    modalFooter: {
      padding: 20,
      paddingTop: 0,
    },
    submitButton: {
      marginTop: 0,
    },
  });

export default AppointmentsScreen;
