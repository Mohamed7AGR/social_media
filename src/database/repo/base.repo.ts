import {
  CreateOptions,
  HydratedDocument,
  Model,
  QueryFilter,
  ProjectionType,
  QueryOptions,
  Types,
  PopulateOptions,
  MongooseBaseQueryOptions,
  MongooseUpdateQueryOptions,
  UpdateQuery,
  UpdateWithAggregationPipeline,
  UpdateWriteOpResult,
} from "mongoose";
import type { IPagination } from "../../common";
import * as mongodb from "mongodb";
export abstract class BaseRepo<TRawDocType> {
  constructor(protected model: Model<TRawDocType>) {}
  //create

  async create({
    data,
  }: {
    data: Partial<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType>>;
  async create({
    data,
    options,
  }: {
    data: Partial<TRawDocType>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType>[]>;

  async create({
    data,
    options,
  }: {
    data: Partial<TRawDocType> | Partial<TRawDocType>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType> | HydratedDocument<TRawDocType>[]> {
    return await this.model.create(data as any, options);
  }

  //findOne
  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean?: false };
  }): Promise<HydratedDocument<TRawDocType> | null>;

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean: true };
  }): Promise<TRawDocType & {_id: Types.ObjectId}| null>;

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean?: boolean };
  }): Promise<HydratedDocument<TRawDocType> | TRawDocType&{_id: Types.ObjectId} | null> {
    return await this.model.findOne(filter, projection, options);
  }

  //findById
  async findById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean?: false };
  }): Promise<HydratedDocument<TRawDocType> | null>;

  async findById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean: true };
  }): Promise<TRawDocType | null>;

  async findById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> & { lean?: boolean };
  }): Promise<HydratedDocument<TRawDocType> | TRawDocType | null> {
    return await this.model.findById(id, projection, options);
  }

  //find
  async find({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType>[]> {
    const query = this.model.find(filter, projection, options);
    if (options?.sort) query.sort(options.sort);
    if (options?.select) query.select(options.select);
    if (options?.limit) query.limit(options.limit);
    if (options?.skip) query.skip(options.skip);
    if (options?.populate) query.populate(options.populate as PopulateOptions);
    if (options?.lean) return (await query.lean()) as any;
    return await query.exec();
  }

  // countDocuments
  async countDocuments({
    filter,
    // options,
  }: {
    filter?: QueryFilter<TRawDocType>;
    // options?:
    //   | (CountOptions & MongooseBaseQueryOptions<TRawDocType> & Abortable)
    //   | null;
  }): Promise<number> {
    return await this.model.countDocuments(filter);
  }

  //pagination
  async pagination({
    filter,
    options,
    projection,
    page,
    limit,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType>;
    page?: number | undefined;
    limit?: number | undefined;
  }): Promise<IPagination<HydratedDocument<TRawDocType> | TRawDocType[]>> {
    page = Number(page) || 1;
    limit = Number(limit) || 10;
    let skip = (page - 1) * limit;
    let data = await this.find({
      filter,
      projection,
      options: { ...options, skip, limit },
    });
    let count = await this.countDocuments({ filter });
    let metadata = {
      documentCount: count,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      hasNextPage: page < Math.ceil(count / limit),
      hasPreviousPage: page > 1,
    };
    return { data, metadata };
  }

  //updateOne
  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline;
    options?:
      | (mongodb.UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>)
      | null;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, update, options);
  }
  //updateMany
  async updateMany({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline;
    options?:
      | (mongodb.UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>)
      | null;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateMany(filter, update, options);
  }
  //deleteOne
  async deleteOne({
    filter,
  }: {
    filter?: QueryFilter<TRawDocType>;
  }): Promise<mongodb.DeleteResult> {
    return await this.model.deleteOne(filter);
  }
  //deleteMany
  async deleteMany({
    filter,
  }: {
    filter?: QueryFilter<TRawDocType>;
  }): Promise<mongodb.DeleteResult> {
    return await this.model.deleteMany(filter);
  }

  //findOneAndUpdate
  async findOneAndUpdate({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType>;
    options?: QueryOptions<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findOneAndUpdate(filter, update, {
      returnDocument: "after",
      ...options,
    });
  }
  //findOneAndDelete
  async findOneAndDelete({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    options: QueryOptions<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findOneAndDelete(filter, options);
  }
}

// export default (model) => {
//     return {
//       findOne: async ({ filter, projection, options, populate }) => {
//         let data = await model
//           .findOne(filter, projection, options)
//           .populate(populate || undefined);
//         return data;
//       },

//       findById: async ({ id, projection, options, populate }) => {
//         let data = await model
//           .findById(id, projection, options)
//           .populate(populate || undefined);
//         return data;
//       },

//       findOneAndUpdate: async ({ filter, update, options, populate }) => {
//         let data = await model
//           .findOneAndUpdate(filter, update, {
//             returnDocument: "after",
//             ...options,
//           })
//           .populate(populate || undefined);
//         return data;
//       },

//       findByIdAndUpdate: async ({ id, update, options, populate }) => {
//         let data = await model
//           .findByIdAndUpdate(id, update, {
//             returnDocument: "after",
//             ...options,
//           })
//           .populate(populate || undefined);
//         return data;
//       },

//        findOneAndDelete : async ({ filter,populate }) => {
//         let data = await model.findOneAndDelete(filter);
//         return data;
//       },

//       findByIdAndDelete : async ({ id,populate }) => {
//         let data = await model.findByIdAndDelete(id);
//         return data;
//       },
//       pagination: async ({ filter, page, limit, sort = undefined, populate }) => {
//         page = Number(page) || 1;
//         limit = Number(limit) || 10;
//         let skip = (page - 1) * limit;
//         let query = model.find(filter).skip(skip).limit(limit);
//         if (sort) {
//           query.sort(sort);
//         }
//         if (populate) {
//           query.populate(populate);
//         }
//         let data = await query.exec();
//         const count = await model.countDocuments(filter);

//         return {  count, data };
//       },

//       create: async ({ data, options }) => {
//         let created = await model.create(data, options);
//         return created;
//       },

//       updateOne: async ({ filter, update, options }) => {
//         let data = await model.updateOne(filter, update, options);
//         return data;
//       },

//       updateMany: async ({ filter, update, options }) => {
//         let data = await model.updateMany(filter, update, options);
//         return data;
//       },

//       deleteOne: async ({ filter }) => {
//         let data = await model.deleteOne(filter);
//         return data;
//       },

//       deleteMany: async ({ filter }) => {
//         let data = await model.deleteMany(filter);
//         return data;
//       },
//     };
//   };
