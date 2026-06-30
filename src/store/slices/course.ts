import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';
import { CollegeStateType } from '../../types/CollegeTypes';
import { CourseDataType, CourseStateType } from '../../types/CourseType';


const { getRequest } = apiHandler;
const sliceName = 'course';


export const courseCollegeList = createAsyncThunk(`${sliceName}/courseList`, async (id: any) => {
    const response = await getRequest(`${rootConstants.COURSE_URL}/college/${id}?page=1&limit=500`);
    return response;
});



const initialState: CourseStateType = {
    courseModelDataLoading: false,
    courseModelListData: [],
};

const courseSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(courseCollegeList.pending, (state) => {
            state.courseModelDataLoading = true;
        });
        builder.addCase(courseCollegeList.fulfilled, (state, action) => {
            state.courseModelListData = action.payload?.data;
            state.courseModelDataLoading = false;
        });
        builder.addCase(courseCollegeList.rejected, (state) => {
            state.courseModelDataLoading = false;
            state.courseModelListData = [];
        });
    },
});

const courseReducers = courseSlice.reducer;
export default courseReducers;